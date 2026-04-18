import os
import json
import joblib
from sqlalchemy import create_engine
import pandas as pd
import click
from models import FrequencyModel, MarkovChainModel

def get_data(region, engine):
    """Fetch historical sequences for a given region."""
    if region == 'xsmb':
        query = "SELECT date, number FROM xsmb_results ORDER BY date ASC"
    elif region == 'xsmn':
        query = "SELECT date, number FROM xsmn_results ORDER BY date ASC"
    elif region == 'vietlott':
        query = "SELECT date, numbers FROM vietlott_results ORDER BY date ASC"
    else:
        raise ValueError("Invalid region")

    df = pd.read_sql(query, engine)

    if region == 'vietlott':
        # Expand comma separated numbers
        sequences = []
        for row in df['numbers']:
            sequences.append(row.split(','))
        return sequences
    else:
        # Group by date to get sequences
        grouped = df.groupby('date')['number'].apply(list).reset_index()
        return grouped['number'].tolist()

@click.command()
@click.option('--region', type=click.Choice(['xsmb', 'xsmn', 'vietlott']), required=True)
@click.option('--model-type', type=click.Choice(['frequency', 'markov']), default='frequency')
@click.option('--output-model', default='model.pkl', help='Path to save trained model')
def train_model(region, model_type, output_model):
    db_url = os.environ.get('DATABASE_URL', 'postgresql://xskt_user:xskt_password@localhost:5432/xskt_db')
    engine = create_engine(db_url)

    try:
        data = get_data(region, engine)
    except Exception as e:
        print(f"Could not load data (has the DB been initialized and scraped?): {e}")
        return

    if not data:
        print("No data found to train on.")
        return

    # Simple split: 80% train, 20% evaluate
    split_idx = int(len(data) * 0.8)
    train_data = data[:split_idx]
    val_data = data[split_idx:]

    if model_type == 'frequency':
        model = FrequencyModel()
    else:
        model = MarkovChainModel()

    print(f"Training {model_type} model on {region} data...")
    model.train(train_data)

    metrics = model.evaluate(val_data)
    print(f"Evaluation metrics: {metrics}")

    joblib.dump(model, output_model)
    print(f"Model saved to {output_model}")

if __name__ == '__main__':
    train_model()
