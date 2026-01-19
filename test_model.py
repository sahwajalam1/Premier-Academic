from llama_cpp import Llama
import os

model_path = r"C:\Users\sahwa\UMAR_ACADEMIC\models\mistral\mistral-7b-instruct-v0.2.Q4_K_M.gguf"

print(f"Checking model at: {model_path}")
print(f"File exists: {os.path.exists(model_path)}")

if os.path.exists(model_path):
    print(f"File size: {os.path.getsize(model_path) / (1024**3):.2f} GB")
    
    try:
        print("\nLoading model...")
        llm = Llama(model_path=model_path, n_ctx=512, verbose=False)
        
        print("\nTesting with simple query...")
        output = llm("Q: What is 2+2? A:", max_tokens=10, stop=["\n"])
        print(f"Response: {output['choices'][0]['text']}")
        
        print("\n✅ Model works correctly!")
    except Exception as e:
        print(f"❌ Error: {e}")
else:
    print("❌ Model file not found!")