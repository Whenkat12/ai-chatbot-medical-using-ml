import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import MultiLabelBinarizer
from joblib import dump
import os

# Download dataset if not present
DATA_URL = 'https://raw.githubusercontent.com/akshitagupta15june/Health-Chatbot/main/Training.csv'
DATA_PATH = 'Training.csv'
if not os.path.exists(DATA_PATH):
    import requests
    r = requests.get(DATA_URL)
    with open(DATA_PATH, 'wb') as f:
        f.write(r.content)

# Load dataset
# The dataset has columns: 'Symptom_1', ..., 'Symptom_17', 'Disease'
df = pd.read_csv(DATA_PATH)

# Gather all unique symptoms
symptom_cols = [col for col in df.columns if col.startswith('Symptom')]
all_symptoms = set()
for col in symptom_cols:
    all_symptoms.update(df[col].dropna().unique())
all_symptoms = sorted([s for s in all_symptoms if isinstance(s, str) and s.strip() and s != 'nan'])

# Multi-hot encode symptoms
def symptoms_to_vector(symptoms):
    return [1 if s in symptoms else 0 for s in all_symptoms]

X = []
for _, row in df.iterrows():
    symptoms = [row[col] for col in symptom_cols if isinstance(row[col], str) and row[col].strip() and row[col] != 'nan']
    X.append(symptoms_to_vector(symptoms))

y = df['Disease']

# Train/test split (not strictly needed for demo, but good practice)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train Random Forest
clf = RandomForestClassifier(n_estimators=100, random_state=42)
clf.fit(X_train, y_train)

# Save model and symptom list
dump({'model': clf, 'symptoms': all_symptoms}, 'ml_model.pkl')

print('Model trained and saved as ml_model.pkl') 