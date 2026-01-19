import os
import logging
from llama_cpp import Llama 
from dotenv import load_dotenv
import utils # Import utils for language detection

# Load environment variables
load_dotenv()

# --- Configuration ---
DEFAULT_MODEL_PATH = r"C:\Users\sahwa\UMAR_ACADEMIC\models\mistral\mistral-7b-instruct-v0.2.Q4_K_M.gguf"
MISTRAL_PATH = os.getenv("MISTRAL_MODEL_PATH", DEFAULT_MODEL_PATH)

logger = logging.getLogger("UMAR_PROCESSOR")
LLM_ENGINE = None

def initialize_engine():
    """Initializes the Mistral Model on CPU."""
    global LLM_ENGINE
    try:
        if os.path.exists(MISTRAL_PATH):
            logger.info(f"💎 Loading Elite Engine from: {MISTRAL_PATH}")
            LLM_ENGINE = Llama(
                model_path=MISTRAL_PATH,
                n_ctx=4096,
                n_threads=6,  
                n_batch=512,  
                n_gpu_layers=0, # STRICT CPU MODE
                verbose=False
            )
            logger.info("✅ Elite Engine Active & Ready")
        else:
            logger.error(f"❌ Critical Error: Model file missing at {MISTRAL_PATH}")
    except Exception as e:
        logger.error(f"❌ Engine Initialization Failed: {e}")

def generate_chat_response(query):
    """Generates a chat response using Mistral with dynamic system prompts."""
    if not LLM_ENGINE:
        return "System Core (Model) is currently offline. Please check server status."

    try:
        # 1. Analyze Intent for "Simple Explanation"
        query_lower = query.lower()
        is_simple_request = any(keyword in query_lower for keyword in ['simple', 'easy', 'explain like i am 5', 'asan bhasa', 'samjhao'])
        
        # 2. Analyze Language using robust util
        lang = utils.detect_language_accurate(query)
        is_hindi = (lang == 'hi')

        # 3. Construct Dynamic System Instruction
        base_instruction = "You are UMAR AI, a Premier Academic Intelligence. "
        
        if is_hindi:
            tone_instruction = (
                "Your goal is to provide accurate and helpful academic answers in Hindi (Devanagari script). "
                "Use formal but accessible Hindi. "
                "For technical terms, you may use English terms in brackets."
            )
        else:
            tone_instruction = (
                "Your mission is to provide accurate, concise, and high-quality answers in English. "
                "Maintain a professional, elite tone."
            )

        if is_simple_request:
            complexity_instruction = (
                "EXPLAIN SIMPLY: Use analogies, simple vocabulary, and step-by-step logic. "
                "Avoid jargon unless defined."
            )
        else:
            complexity_instruction = (
                "If the query is technical (Math/Physics), use step-by-step logic and first principles. "
                "Be precise and to the point."
            )

        system_instruction = f"{base_instruction} {tone_instruction} {complexity_instruction} Strictly NO spam."
        
        # 4. Format Prompt
        full_prompt = f"[INST] {system_instruction} \n\n Question: {query} [/INST]"

        # 5. Generate
        output = LLM_ENGINE(
            full_prompt, 
            max_tokens=800, 
            stop=["</s>", "[/INST]", "User:"], 
            temperature=0.1, # Keep it low for accuracy
            top_p=0.95,
            repeat_penalty=1.1,
            echo=False
        )
        return output['choices'][0]['text'].strip()

    except Exception as e:
        logger.error(f"Intelligence Failure: {e}")
        return "I encountered a processing anomaly. Please refine your query."

def generate_summary(text):
    """Generates an academic summary."""
    if not LLM_ENGINE:
        return "Elite Engine is offline."

    try:
        # Detect language for summary
        lang = utils.detect_language_accurate(text[:1000])
        is_hindi = (lang == 'hi')
        
        if is_hindi:
             prompt = f"[INST] Act as an Elite Academic Summarizer. Analyze the following Hindi text and provide a structured summary in Hindi with: \n1. मुख्य अवधारणाएँ (Key Concepts) \n2. महत्वपूर्ण बिंदु (Critical Points) \n3. निष्कर्ष (Takeaways). \n\n Text: {text} [/INST]"
        else:
             prompt = f"[INST] Act as an Elite Academic Summarizer. Analyze the following text and provide a structured summary with: \n1. Key Concepts \n2. Critical Formulae/Dates \n3. Core Takeaways. \n\n Text: {text} [/INST]"
        
        output = LLM_ENGINE(
            prompt,
            max_tokens=1024,
            stop=["</s>", "[/INST]"],
            temperature=0.2, 
            echo=False
        )
        return output['choices'][0]['text'].strip()
    except Exception as e:
        logger.error(f"Summarization Error: {e}")
        return "Analysis failed due to an internal error."