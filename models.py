import numpy as np
import pandas as pd
from collections import defaultdict

class ModelInterface:
    def train(self, data):
        """Train the model on the given sequences of data."""
        pass

    def evaluate(self, data):
        """Evaluate the model and return metrics."""
        pass

    def predict(self, current_sequence=None):
        """Output predictions (probability distribution)."""
        pass

class FrequencyModel(ModelInterface):
    """Simple model that uses the historical frequency of numbers as probabilities."""
    def __init__(self):
        self.frequencies = defaultdict(int)
        self.total = 0

    def train(self, data):
        # data is expected to be a list of lists of numbers drawn for a particular day
        for day_draws in data:
            for num in day_draws:
                self.frequencies[num] += 1
                self.total += 1

    def evaluate(self, data):
        # Dummy evaluation: how often does the most frequent number appear in validation set
        if self.total == 0 or not data: return {"accuracy": 0.0}

        most_frequent = max(self.frequencies, key=self.frequencies.get)
        hits = 0
        total_draws = 0
        for day_draws in data:
            if most_frequent in day_draws:
                hits += 1
            total_draws += 1

        return {"most_frequent_hit_rate": hits / total_draws if total_draws > 0 else 0}

    def predict(self, current_sequence=None):
        if self.total == 0:
            return {}
        probs = {num: count / self.total for num, count in self.frequencies.items()}
        # return top 10 for brevity in json, sorted by prob
        sorted_probs = dict(sorted(probs.items(), key=lambda item: item[1], reverse=True)[:10])
        return sorted_probs

class MarkovChainModel(ModelInterface):
    """Simple 1st order Markov Chain to predict next number given previous."""
    def __init__(self):
        self.transitions = defaultdict(lambda: defaultdict(int))
        self.state_counts = defaultdict(int)

    def train(self, data):
        # data: list of lists
        # Flattens sequences by day, or can treat each day as a sequence
        for sequence in data:
            for i in range(len(sequence) - 1):
                curr_state = sequence[i]
                next_state = sequence[i+1]
                self.transitions[curr_state][next_state] += 1
                self.state_counts[curr_state] += 1

    def evaluate(self, data):
        hits = 0
        total = 0
        for sequence in data:
            for i in range(len(sequence) - 1):
                curr_state = sequence[i]
                next_state = sequence[i+1]
                if self.state_counts[curr_state] > 0:
                    best_next = max(self.transitions[curr_state], key=self.transitions[curr_state].get)
                    if best_next == next_state:
                        hits += 1
                total += 1
        return {"markov_accuracy": hits / total if total > 0 else 0}

    def predict(self, current_sequence=None):
        if not current_sequence or len(current_sequence) == 0:
            return {}
        last_state = current_sequence[-1]

        if self.state_counts[last_state] == 0:
            return {}

        probs = {nxt: count / self.state_counts[last_state]
                 for nxt, count in self.transitions[last_state].items()}

        sorted_probs = dict(sorted(probs.items(), key=lambda item: item[1], reverse=True)[:10])
        return sorted_probs
