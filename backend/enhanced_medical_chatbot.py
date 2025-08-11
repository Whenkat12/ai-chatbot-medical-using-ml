# enhanced_medical_chatbot.py
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from typing import List, Dict
from typing import List, Dict

class MedicalEncyclopediaBot:
    def __init__(self, dataset_path: str = "../../complete_medical_encyclopedia_dataset.csv"):
        """
        Initialize the medical encyclopedia chatbot with the comprehensive dataset
        """
        self.dataset_path = dataset_path
        self.medical_data = None
        self.vectorizer = None
        self.tfidf_matrix = None
        self.load_medical_data()
        
    def load_medical_data(self):
        """
        Load and preprocess the medical encyclopedia dataset
        """
        try:
            print("Loading medical encyclopedia dataset...")
            # Read the CSV file
            self.medical_data = pd.read_csv(self.dataset_path)
            
            # Clean and preprocess the data
            self.medical_data = self.medical_data.dropna(subset=['Disease/Condition'])
            
            # Create a combined text field for searching
            self.medical_data['combined_text'] = self.medical_data.apply(
                lambda row: ' '.join([
                    str(row.get('Disease/Condition', '')) if pd.notna(row.get('Disease/Condition')) else '',
                    str(row.get('Definition', '')) if pd.notna(row.get('Definition')) else '',
                    str(row.get('Symptoms', '')) if pd.notna(row.get('Symptoms')) else '',
                    str(row.get('Treatment Type', '')) if pd.notna(row.get('Treatment Type')) else '',
                    str(row.get('Treatment Detail', '')) if pd.notna(row.get('Treatment Detail')) else '',
                    str(row.get('Medication', '')) if pd.notna(row.get('Medication')) else '',
                    str(row.get('Disease Stage', '')) if pd.notna(row.get('Disease Stage')) else '',
                    str(row.get('Prognosis', '')) if pd.notna(row.get('Prognosis')) else ''
                ]), axis=1
            )
            
            # Initialize TF-IDF vectorizer
            self.vectorizer = TfidfVectorizer(
                max_features=5000,
                stop_words='english',
                ngram_range=(1, 2),
                min_df=2
            )
            
            # Create TF-IDF matrix
            self.tfidf_matrix = self.vectorizer.fit_transform(self.medical_data['combined_text'])
            
            print(f"Loaded {len(self.medical_data)} medical entries")
            print(f"TF-IDF matrix shape: {self.tfidf_matrix.shape}")
            
        except Exception as e:
            print(f"Error loading medical data: {e}")
            self.medical_data = None
            self.vectorizer = None
            self.tfidf_matrix = None
    
    def search_medical_info(self, query: str, top_k: int = 3) -> List[Dict]:
        """
        Search for medical information based on user query
        """
        if self.medical_data is None or self.vectorizer is None:
            return []

        try:
            # Direct case-insensitive match on Disease/Condition
            direct_matches = self.medical_data[self.medical_data['Disease/Condition'].str.lower() == query.strip().lower()]
            results = []
            if not direct_matches.empty:
                for _, row in direct_matches.iterrows():
                    results.append({
                        'disease_condition': row.get('Disease/Condition', ''),
                        'definition': row.get('Definition', ''),
                        'symptoms': row.get('Symptoms', ''),
                        'treatment_type': row.get('Treatment Type', ''),
                        'treatment_detail': row.get('Treatment Detail', ''),
                        'medication': row.get('Medication', ''),
                        'disease_stage': row.get('Disease Stage', ''),
                        'prognosis': row.get('Prognosis', ''),
                        'similarity_score': 1.0
                    })
                return results

            # Vectorize the query
            query_vector = self.vectorizer.transform([query])

            # Calculate similarity scores
            similarity_scores = cosine_similarity(query_vector, self.tfidf_matrix).flatten()

            # Get top k most similar entries
            top_indices = similarity_scores.argsort()[-top_k:][::-1]

            for idx in top_indices:
                if similarity_scores[idx] > 0.03:  # Lowered threshold for more matches
                    row = self.medical_data.iloc[idx]
                    results.append({
                        'disease_condition': row.get('Disease/Condition', ''),
                        'definition': row.get('Definition', ''),
                        'symptoms': row.get('Symptoms', ''),
                        'treatment_type': row.get('Treatment Type', ''),
                        'treatment_detail': row.get('Treatment Detail', ''),
                        'medication': row.get('Medication', ''),
                        'disease_stage': row.get('Disease Stage', ''),
                        'prognosis': row.get('Prognosis', ''),
                        'similarity_score': float(similarity_scores[idx])
                    })

            return results

        except Exception as e:
            print(f"Error searching medical info: {e}")
            return []
    
    def format_medical_response(self, results: List[Dict]) -> str:
        """
        Format medical search results into a readable response
        """
        if not results:
            return "I couldn't find specific information about that in my medical database. Please consult with a healthcare professional for personalized medical advice."
        
        response_parts = []
        
        for i, result in enumerate(results[:2]):  # Limit to top 2 results
            disease = result['disease_condition']
            definition = result['definition']
            symptoms = result['symptoms']
            treatment = result['treatment_detail']
            medication = result['medication']
            
            response_parts.append(f"**{disease}**")
            
            if definition and pd.notna(definition) and str(definition).strip():
                response_parts.append(f"**Definition:** {definition}")
            
            if symptoms and pd.notna(symptoms) and str(symptoms).strip():
                response_parts.append(f"**Common Symptoms:** {symptoms}")
            
            if treatment and pd.notna(treatment) and str(treatment).strip():
                response_parts.append(f"**Treatment:** {treatment}")
            
            if medication and pd.notna(medication) and str(medication).strip():
                response_parts.append(f"**Medications:** {medication}")
            
            if i < len(results) - 1:
                response_parts.append("---")
        
        response_parts.append("\n**Important:** This information is for educational purposes only. Please consult with a healthcare professional for personalized medical advice and treatment.")
        
        return "\n\n".join(response_parts)
    
    def get_medical_response(self, query: str) -> str:
        """
        Get a comprehensive medical response based on the encyclopedia data
        """
        # Search for relevant medical information
        results = self.search_medical_info(query)
        
        if results:
            return self.format_medical_response(results)
        else:
            # Fallback to general medical advice
            return f"I understand you're asking about '{query}'. While I couldn't find specific information about this in my medical database, it's important to consult with a healthcare professional for personalized medical advice."
    
    def get_symptom_checker_response(self, symptoms: str) -> str:
        """
        Enhanced symptom checker using the medical encyclopedia
        """
        # Search for conditions that might match the symptoms
        results = self.search_medical_info(symptoms, top_k=5)
        
        if results:
            response_parts = ["Based on the symptoms you mentioned, here are some conditions that might be relevant:"]
            
            for result in results[:3]:
                disease = result['disease_condition']
                symptoms_info = result['symptoms']
                
                response_parts.append(f"**{disease}**")
                if symptoms_info and pd.notna(symptoms_info) and str(symptoms_info).strip():
                    response_parts.append(f"Symptoms: {symptoms_info}")
                response_parts.append("")
            
            response_parts.append("**Important:** This is not a diagnosis. Please consult with a healthcare professional for proper evaluation and treatment.")
            
            return "\n".join(response_parts)
        else:
            return f"I understand you're experiencing symptoms related to '{symptoms}'. For proper evaluation and diagnosis, please consult with a healthcare professional."
    
    def get_treatment_info(self, condition: str) -> str:
        """
        Get treatment information for a specific condition
        """
        results = self.search_medical_info(condition, top_k=3)
        
        if results:
            response_parts = [f"Treatment information for **{condition}**:\n"]
            
            for result in results:
                disease = result['disease_condition']
                treatment_type = result['treatment_type']
                treatment_detail = result['treatment_detail']
                medication = result['medication']
                
                response_parts.append(f"**{disease}**")
                
                if treatment_type and pd.notna(treatment_type) and str(treatment_type).strip():
                    response_parts.append(f"Treatment Type: {treatment_type}")
                
                if treatment_detail and pd.notna(treatment_detail) and str(treatment_detail).strip():
                    response_parts.append(f"Treatment Details: {treatment_detail}")
                
                if medication and pd.notna(medication) and str(medication).strip():
                    response_parts.append(f"Medications: {medication}")
                
                response_parts.append("")
            
            response_parts.append("**Important:** Treatment should be prescribed by a healthcare professional based on your specific condition and medical history.")
            
            return "\n".join(response_parts)
        else:
            return f"I couldn't find specific treatment information for '{condition}'. Please consult with a healthcare professional for personalized treatment recommendations."

# Create a global instance
medical_bot = MedicalEncyclopediaBot()

def get_enhanced_medical_response(query: str) -> str:
    """
    Get an enhanced medical response using the encyclopedia data
    """
    return medical_bot.get_medical_response(query)

def get_enhanced_symptom_checker_response(symptoms: str) -> str:
    """
    Get an enhanced symptom checker response
    """
    return medical_bot.get_symptom_checker_response(symptoms)

def get_enhanced_treatment_info(condition: str) -> str:
    """
    Get enhanced treatment information
    """
    return medical_bot.get_treatment_info(condition) 