import time

import config
from rag import get_llm, get_vectorstore, _text

print("Chat model:", config.CHAT_MODEL)

t = time.time()
r = get_vectorstore().similarity_search_with_relevance_scores("what is a cell", k=3)
print(f"Search (embedding + database): {time.time()-t:.1f}s, results: {len(r)}")

t = time.time()
print(_text(get_llm().invoke("Say hello in one short sentence.")))
print(f"Gemini answer: {time.time()-t:.1f}s")