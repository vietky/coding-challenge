import joblib
import json
import click

@click.command()
@click.option('--model-path', default='model.pkl', help='Path to the trained model')
@click.option('--last-numbers', default='', help='Comma separated list of last drawn numbers (for markov)')
@click.option('--output-json', default='predictions.json', help='Path to output JSON')
def predict(model_path, last_numbers, output_json):
    try:
        model = joblib.load(model_path)
    except FileNotFoundError:
        print(f"Model file {model_path} not found.")
        return

    seq = last_numbers.split(',') if last_numbers else []

    probs = model.predict(current_sequence=seq)

    with open(output_json, 'w') as f:
        json.dump(probs, f, indent=4)

    print(f"Predictions saved to {output_json}")
    print(json.dumps(probs, indent=4))

if __name__ == '__main__':
    predict()
