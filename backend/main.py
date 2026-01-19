from flask import Flask, render_template, request, jsonify, send_from_directory
from flask_cors import CORS
import os
import uuid
import logging
import sys

# --- Windows Console Fix (Crucial) ---
# This prevents OSError: [WinError 6] The handle is invalid
if sys.platform == 'win32':
    import colorama
    colorama.init()

# Disable Flask's default banner which often causes the write error on Windows
if 'flask.cli' in sys.modules:
    sys.modules['flask.cli'].show_server_banner = lambda *x: None

# Import custom modules
import processor
import utils

# --- Configuration ---
# Template folder points to ../templates assuming index.html is there
# Static folder points to ../static for js/css/audio serving
app = Flask(__name__, template_folder="../templates", static_folder="../static")
CORS(app, resources={r"/*": {"origins": "*"}})

app.config['MAX_CONTENT_LENGTH'] = 100 * 1024 * 1024  # 100MB Limit
app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(__file__), 'uploads')
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# --- Logging ---
# Using StreamHandler with sys.stdout explicitly can sometimes bypass the issue
logging.basicConfig(
    level=logging.INFO, 
    format='%(asctime)s | %(levelname)s: %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger("UMAR_MAIN")

# --- Routes ---

@app.route('/')
def index():
    return render_template('index.html') 

@app.route('/api/chat', methods=['POST'])
def chat_endpoint():
    try:
        data = request.json
        if not data:
            return jsonify({'error': 'Invalid JSON'}), 400

        user_query = data.get('message', '').strip()
        conversation_id = data.get('conversationId')
        # autoSpeak is sent by frontend but currently handled client-side via Web Speech API in script.js
        # If backend TTS is needed in future, we can use this flag.

        if not user_query:
            return jsonify({'error': 'Null query received'}), 400

        # 1. Detect Greeting
        is_greeting, clean_query = utils.detect_and_clean_greeting(user_query)

        # 2. Instant Response for Pure Greetings
        if is_greeting and not clean_query:
            response_text = "<strong>UMAR AI:</strong> Wa alaykumu s-salam! The Premier Academic Intelligence is at your service. Please state your query."
            return jsonify({
                'status': 'success',
                'formatted_response': response_text,
                'response': "Wa alaykumu s-salam! The Premier Academic Intelligence is at your service. Please state your query.", # For TTS
                'conversationId': conversation_id or str(uuid.uuid4())
            })

        # 3. AI Processing
        ai_response = processor.generate_chat_response(clean_query)

        # 4. Formatting
        final_output = utils.format_premium_response(ai_response, is_greeting)

        return jsonify({
            'status': 'success',
            'formatted_response': final_output,
            'response': final_output, # For TTS compatibility
            'conversationId': conversation_id or str(uuid.uuid4()),
            'audio_file': None # Logic for backend TTS generation could go here if needed
        })
    except Exception as e:
        logger.error(f"Chat Error: {e}")
        return jsonify({'error': 'Internal Server Error'}), 500

@app.route('/api/summarize', methods=['POST'])
def summarize_endpoint():
    try:
        data = request.json
        if not data:
            return jsonify({'error': 'Invalid JSON'}), 400

        text_input = data.get('text', '')
        image_b64 = data.get('image', None)
        
        # Process attached file content
        file_content = utils.process_file_content(image_b64) if image_b64 else ""
        full_context = f"{text_input}\n{file_content}".strip()

        if not full_context:
            return jsonify({'error': 'No content to analyze'}), 400

        summary_output = processor.generate_summary(full_context)

        return jsonify({
            'status': 'success',
            'formatted_content': summary_output,
            'summary': summary_output 
        })
    except Exception as e:
        logger.error(f"Summarize Error: {e}")
        return jsonify({'error': 'Internal Server Error'}), 500

@app.route('/api/conversations', methods=['GET'])
def get_conversations():
    # Placeholder for conversation history endpoint requested by script.js
    # Real implementation would require a database.
    # Returning empty list or mock data for now to prevent frontend errors.
    return jsonify({
        'conversations': [] 
    })

if __name__ == '__main__':
    # Manually print the banner since we disabled the automatic one
    try:
        print("\n" + "█"*60)
        print("💎 UMAR AI – PREMIER ACADEMIC INTELLIGENCE SYSTEM")
        print("   STATUS: ONLINE")
        print("   MODE:   CPU OPTIMIZED (Mistral 7B)")
        print("   SERVER: http://localhost:5000")
        print("█"*60 + "\n")
    except Exception:
        pass # Ignore print errors if console is totally broken
    
    # Initialize Model Logic
    processor.initialize_engine()
    
    # Run server without reloader to prevent Windows handle errors
    # debug=False is critical to avoid the reloader which often causes the handle error
    app.run(host='0.0.0.0', port=5000, debug=False, use_reloader=False)