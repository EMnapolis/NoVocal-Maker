/**
 * This service uses the Web Audio API to perform "Center Channel Suppression".
 * Most vocals are mixed in the center (equal amplitude in L and R channels).
 * By inverting one channel and adding it to the other (L + (-R)), we cancel out center-panned audio.
 */

export class VocalRemover {
  private audioContext: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private gainNode: GainNode | null = null;
  private streamDestination: MediaStreamAudioDestinationNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: BlobPart[] = [];

  constructor() {
    // Lazy initialization handled in methods
  }

  init(audioElement: HTMLAudioElement) {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    if (this.sourceNode) return; // Already initialized

    this.sourceNode = this.audioContext.createMediaElementSource(audioElement);
    
    // Create nodes for vocal removal logic
    // We will use a channel splitter, invert one, and merge
    // Actually, for better recording support, we'll build a graph that results in the processed audio.
    
    // Logic: 
    // 1. Split stereo into L and R.
    // 2. Invert R.
    // 3. Sum L + (-R) = Mono Instrumental (roughly).
    
    // Create a destination for the "Processed" audio to be recorded
    this.streamDestination = this.audioContext.createMediaStreamDestination();
    
    // Create a Gain Node for volume control
    this.gainNode = this.audioContext.createGain();

    // -- Graph Setup --

    // 1. Splitter
    const splitter = this.audioContext.createChannelSplitter(2);
    
    // 2. Merger
    const merger = this.audioContext.createChannelMerger(2);
    
    // 3. Inverter (Gain -1)
    const inverter = this.audioContext.createGain();
    inverter.gain.value = -1;

    // Connect Source -> Splitter
    this.sourceNode.connect(splitter);

    // Left Channel (0) -> Merger (0) & Merger (1)
    // Right Channel (1) -> Inverter -> Merger (0) & Merger (1)
    
    // We are making a mono signal (L-R) and playing it on both speakers
    splitter.connect(merger, 0, 0); // L -> Out L
    splitter.connect(merger, 0, 1); // L -> Out R
    
    splitter.connect(inverter, 1); // R -> Inverter
    inverter.connect(merger, 0, 0); // -R -> Out L
    inverter.connect(merger, 0, 1); // -R -> Out R

    // Connect Merger to Gain (Master Volume)
    merger.connect(this.gainNode);
    
    // Connect Gain to Destination (Speakers)
    this.gainNode.connect(this.audioContext.destination);
    
    // Connect Gain to Stream Destination (For Recording)
    this.gainNode.connect(this.streamDestination);
  }

  async startRecording() {
    if (!this.streamDestination) return;
    
    this.recordedChunks = [];
    const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') 
      ? 'audio/webm;codecs=opus' 
      : 'audio/webm';

    this.mediaRecorder = new MediaRecorder(this.streamDestination.stream, { mimeType });
    
    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        this.recordedChunks.push(event.data);
      }
    };

    this.mediaRecorder.start();
  }

  async stopRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder) {
        reject("Recorder not initialized");
        return;
      }

      this.mediaRecorder.onstop = () => {
        const blob = new Blob(this.recordedChunks, { type: 'audio/wav' });
        this.recordedChunks = [];
        resolve(blob);
      };

      this.mediaRecorder.stop();
    });
  }

  toggleOriginal(isOriginal: boolean) {
    // If isOriginal is true, we need to bypass the phase cancellation
    // This requires a more complex graph switch, simplified here for demo:
    // In a full app, we would have a dry/wet mix. 
    // For this demo, we assume the user processes it and downloads.
  }

  resume() {
    this.audioContext?.resume();
  }
}

export const vocalRemover = new VocalRemover();