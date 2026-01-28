from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer

app = Flask(__name__)
CORS(app)

# Load dataset
df = pd.read_csv('data.csv')
df.columns = df.columns.str.strip().str.lower()

# Drop unnecessary columns if any (adjust accordingly)
drop_cols = ['id', 'state_id', 'state_name', 'min_price', 'max_price', 'grade', 'commodity_id',
             'census_state_id', 'census_state_name', 'district_id', 'market_id', 'census_district_id', 'census_district_name']
df = df.drop(columns=[col for col in drop_cols if col in df.columns])

# Preprocess
df['variety'] = df['variety'].fillna('Unknown')
df['date'] = pd.to_datetime(df['date'])
df['day'] = df['date'].dt.day
df['month'] = df['date'].dt.month
df.drop(columns=['date'], inplace=True)

X = df.drop('modal_price', axis=1)
y = df['modal_price']

categorical_features = ['district_name', 'market_name', 'commodity_name', 'variety']
preprocessor = ColumnTransformer(
    transformers=[('cat', OneHotEncoder(handle_unknown='ignore'), categorical_features)],
    remainder='passthrough'
)

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
X_train_processed = preprocessor.fit_transform(X_train)

model = RandomForestRegressor(n_estimators=10, random_state=42)
model.fit(X_train_processed, y_train)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    input_df = pd.DataFrame({
        'district_name': [data['district']],
        'market_name': [data['market']],
        'commodity_name': [data['commodity']],
        'variety': [data['variety']],
        'day': [int(data['day'])],
        'month': [int(data['month'])]
    })
    input_processed = preprocessor.transform(input_df)
    prediction = model.predict(input_processed)[0]
    return jsonify({'price': round(prediction, 2)})

if __name__ == '__main__':
    app.run(debug=True)
