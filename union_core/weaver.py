from dataclasses import dataclass
from collections import deque
from typing import Deque, Optional
import uuid

@dataclass
class Frame:
    """
    A single thread of visual reality.
    
    Attributes:
        timestamp (float): The moment in time this frame occurred.
        pixel_data (bytes): The raw visual essence.
    """
    timestamp: float
    pixel_data: bytes

@dataclass
class AudioChunk:
    """
    A fragment of the sonic tapestry.
    
    Attributes:
        timestamp (float): The moment in time this chunk began.
        waveform (bytes): The raw auditory vibration.
    """
    timestamp: float
    waveform: bytes

@dataclass
class FusedEvent:
    """
    A unified moment of synchronized reality (Sema).
    
    Attributes:
        id (str): Unique identifier for this fused event.
        timestamp (float): The synchronized timestamp.
        video (Frame): The visual component.
        audio (AudioChunk): The auditory component.
    """
    id: str
    timestamp: float
    video: Frame
    audio: AudioChunk

class Weaver:
    """
    The Sema Node: Weaver of Time and Perception.
    
    This class synchronizes independent streams of Video (Sight) and Audio (Sound)
    into a unified coherent reality (FusedEvent). It maintains internal buffers
    to handle temporal jitter, ensuring that the output stream represents a
    consistent timeline aligned by the laws of Ma'at.
    """
    
    def __init__(self) -> None:
        self._video_buffer: Deque[Frame] = deque()
        self._audio_buffer: Deque[AudioChunk] = deque()
        self._max_buffer_duration: float = 10.0

    def ingest_video(self, frame: Frame) -> None:
        """
        Ingests a visual thread into the tapestry.
        
        Args:
            frame (Frame): The video frame to buffer.
        """
        self._video_buffer.append(frame)
        self._prune_buffer(self._video_buffer)

    def ingest_audio(self, chunk: AudioChunk) -> None:
        """
        Ingests a sonic thread into the tapestry.
        
        Args:
            chunk (AudioChunk): The audio chunk to buffer.
        """
        self._audio_buffer.append(chunk)
        self._prune_buffer(self._audio_buffer)

    def _prune_buffer(self, buffer: Deque) -> None:
        """
        Enforces the temporal constraints of the buffer.
        Removes elements that exceed the maximum duration retention policy.
        """
        if not buffer:
            return
            
        newest_ts = buffer[-1].timestamp
        
        while buffer and (newest_ts - buffer[0].timestamp > self._max_buffer_duration):
            buffer.popleft()

    def weave(self) -> Optional[FusedEvent]:
        """
        Attempts to weave the oldest threads of sight and sound into a FusedEvent.
        
        Logic:
            - Delta = |Video.ts - Audio.ts|
            - Match (< 33ms): Return FusedEvent, consume both.
            - Video Ahead (> 33ms): Audio is old noise. Drop Audio.
            - Video Behind (< -33ms): Wait for more Video. Return None.
            
        Returns:
            Optional[FusedEvent]: The unified event if synchronized, else None.
        """
        if not self._video_buffer or not self._audio_buffer:
            return None

        video = self._video_buffer[0]
        audio = self._audio_buffer[0]
        
        delta = video.timestamp - audio.timestamp
        abs_delta = abs(delta)
        
        # Perfect Match (within ~1 frame at 30fps)
        if abs_delta < 0.033:
            vid = self._video_buffer.popleft()
            aud = self._audio_buffer.popleft()
            return FusedEvent(
                id=str(uuid.uuid4()),
                timestamp=vid.timestamp,
                video=vid,
                audio=aud
            )
            
        # Lag: Video is AHEAD of Audio (Video.ts > Audio.ts + 0.033)
        # This means Audio is too old (late) relative to the current video match point.
        # We drop the audio as "old noise" to let the audio stream catch up.
        if delta > 0.033:
            self._audio_buffer.popleft()
            # We consumed audio, but we don't return an event yet.
            # The caller can retry weaving.
            return None
            
        # Wait: Video is BEHIND Audio (Video.ts < Audio.ts - 0.033)
        # This means we have a future audio packet but an old video frame.
        # We wait for more video history? Or actually, based on logic, we just block
        # until the old video is pruned or we get a match?
        # Implementing strict "Wait" as requested.
        return None
