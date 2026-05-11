/**
 * MediaMTX WHEP (WebRTC-HTTP Egress Protocol) subscriber client.
 *
 * MediaMTX exposes WHEP at `<base>/<stream>/whep`. We POST our SDP offer as
 * `application/sdp` and the server returns the answer. The Location header
 * (if provided) identifies the session and accepts DELETE to terminate.
 */

export interface WhepSessionOptions {
  baseUrl: string;
  streamName: string;
  signal?: AbortSignal;
  iceServers?: RTCIceServer[];
  onTrack: (stream: MediaStream) => void;
  onConnectionStateChange?: (state: RTCPeerConnectionState) => void;
}

export interface WhepSession {
  pc: RTCPeerConnection;
  resourceUrl: string | null;
  close: () => Promise<void>;
}

const SDP_TYPE = 'application/sdp';

const trimTrailingSlash = (s: string): string => s.replace(/\/+$/, '');

export const buildWhepUrl = (baseUrl: string, streamName: string): string => {
  const base = trimTrailingSlash(baseUrl);
  const name = streamName.replace(/^\/+|\/+$/g, '');
  return `${base}/${name}/whep`;
};

const waitForIceGathering = (pc: RTCPeerConnection, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    if (pc.iceGatheringState === 'complete') {
      resolve();
      return;
    }

    const cleanup = () => {
      pc.removeEventListener('icegatheringstatechange', onChange);
      signal?.removeEventListener('abort', onAbort);
    };

    const onChange = () => {
      if (pc.iceGatheringState === 'complete') {
        cleanup();
        resolve();
      }
    };

    const onAbort = () => {
      cleanup();
      reject(new DOMException('Aborted', 'AbortError'));
    };

    pc.addEventListener('icegatheringstatechange', onChange);
    signal?.addEventListener('abort', onAbort);

    // Fallback: don't wait forever for trickle-only servers.
    setTimeout(() => {
      cleanup();
      resolve();
    }, 2500);
  });

export const startWhepSession = async (
  opts: WhepSessionOptions,
): Promise<WhepSession> => {
  const { baseUrl, streamName, signal, onTrack, onConnectionStateChange } = opts;

  const pc = new RTCPeerConnection({
    iceServers: opts.iceServers ?? [{ urls: 'stun:stun.l.google.com:19302' }],
    bundlePolicy: 'max-bundle',
  });

  pc.addTransceiver('video', { direction: 'recvonly' });
  pc.addTransceiver('audio', { direction: 'recvonly' });

  const remoteStream = new MediaStream();
  pc.ontrack = (event) => {
    event.streams[0]?.getTracks().forEach((t) => remoteStream.addTrack(t));
    if (!event.streams[0]) remoteStream.addTrack(event.track);
    onTrack(remoteStream);
  };

  if (onConnectionStateChange) {
    pc.onconnectionstatechange = () => onConnectionStateChange(pc.connectionState);
  }

  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  await waitForIceGathering(pc, signal);

  const localSdp = pc.localDescription?.sdp;
  if (!localSdp) {
    pc.close();
    throw new Error('Failed to create local SDP offer');
  }

  const url = buildWhepUrl(baseUrl, streamName);
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': SDP_TYPE,
        Accept: SDP_TYPE,
      },
      body: localSdp,
      signal,
    });
  } catch (err) {
    pc.close();
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new Error(
      `Network error reaching ${url}: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  if (!response.ok) {
    pc.close();
    throw new Error(
      `WHEP handshake failed (${response.status} ${response.statusText}) at ${url}`,
    );
  }

  const answerSdp = await response.text();
  if (!answerSdp) {
    pc.close();
    throw new Error('WHEP server returned an empty SDP answer');
  }

  await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });

  const locationHeader = response.headers.get('location');
  const resourceUrl = locationHeader ? new URL(locationHeader, url).toString() : null;

  const close = async (): Promise<void> => {
    try {
      if (resourceUrl) {
        await fetch(resourceUrl, { method: 'DELETE' }).catch(() => undefined);
      }
    } finally {
      pc.getSenders().forEach((s) => s.track?.stop());
      pc.getReceivers().forEach((r) => r.track?.stop());
      pc.close();
    }
  };

  return { pc, resourceUrl, close };
};

export const captureVideoFrame = (video: HTMLVideoElement): Promise<Blob> =>
  new Promise((resolve, reject) => {
    const w = video.videoWidth;
    const h = video.videoHeight;
    if (!w || !h) {
      reject(new Error('Video has no dimensions yet'));
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Canvas 2D context unavailable'));
      return;
    }
    ctx.drawImage(video, 0, 0, w, h);
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('toBlob returned null'));
      },
      'image/jpeg',
      0.92,
    );
  });
