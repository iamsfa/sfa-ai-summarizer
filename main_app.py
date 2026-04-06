from flask import Flask, render_template, request, jsonify
from PyPDF2 import PdfReader
import google.generativeai as genai
import os
from dotenv import load_dotenv

# Secret .env file ko load karna
load_dotenv()

app = Flask(__name__)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/summarize', methods=['POST'])
def summarize():
    try:
        # Ab HTML se key nahi mangni, seedha apne secret file se uthani hai
        api_key = os.getenv("GEMINI_API_KEY")
        pdf_file = request.files.get('pdf_file')

        if not api_key:
            return jsonify({'error': 'Server Error: API Key missing in .env file!'}), 500
            
        if not pdf_file:
            return jsonify({'error': 'PDF file zaroori hai!'}), 400

        # PDF se text nikalna
        reader = PdfReader(pdf_file)
        document_text = ""
        for page in reader.pages:
            text = page.extract_text()
            if text:
                document_text += text

        # AI ko call karna
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        prompt = f"Analyze the following document and provide a highly concise summary strictly in English. Extract only the main concepts and core takeaways. Present the output in 5 to 7 clear bullet points.\n\nDocument Text:\n{document_text}"
        
        response = model.generate_content(prompt)
        
        return jsonify({'summary': response.text})

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=8080)