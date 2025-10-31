from services.processors.enrich_agent import langid

def test_langid_detects_english():
    lang, _ = langid.classify("This is a simple English sentence.")
    assert lang == "en"
