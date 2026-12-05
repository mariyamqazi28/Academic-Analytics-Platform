import time

import config
from langchain_google_genai import ChatGoogleGenerativeAI
from rag import _text

models = [
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash-lite",
    "gemini-2.5-flash-lite",
    "gemini-3.5-flash",
]

for name in models:
    t = time.time()
    try:
        llm = ChatGoogleGenerativeAI(
            model=name, google_api_key=config.GOOGLE_API_KEY, timeout=20, max_retries=0
        )
        out = _text(llm.invoke("Say hello in one short sentence."))
        print(f"OK   {name}: {time.time()-t:.1f}s - {out}")
    except Exception as e:
        print(f"FAIL {name}: {time.time()-t:.1f}s - {str(e)[:120]}")