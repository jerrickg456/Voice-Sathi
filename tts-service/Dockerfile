# VoiceSathi neural voice service (Meta MMS-TTS, CPU, no API keys).
# Also deployable as a free Hugging Face Docker Space (16 GB RAM CPU tier).
FROM python:3.11-slim
WORKDIR /app
ENV PYTHONUNBUFFERED=1 HF_HOME=/app/hf PORT=5050
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app.py indic_numbers.py ./
# Bake the 5 voice models into the image so the container works offline and starts fast.
RUN python -c "from transformers import VitsModel, AutoTokenizer as T; [ (T.from_pretrained(m), VitsModel.from_pretrained(m)) for m in ['facebook/mms-tts-ben','facebook/mms-tts-mar','facebook/mms-tts-tam','facebook/mms-tts-tel','facebook/mms-tts-kan'] ]"
EXPOSE 5050
CMD ["sh", "-c", "uvicorn app:app --host 0.0.0.0 --port ${PORT}"]
