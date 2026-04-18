#!/bin/bash
# deploy_train.sh
# Script to deploy the application and execute the training script on a cloud VM (like vast.ai or AWS)

set -e

# --- Configuration ---
# Update these with your VM's details. For vast.ai, it typically looks like root@<ip> -p <port>
REMOTE_USER="root"
REMOTE_HOST="<your_vast_ai_ip>"
REMOTE_PORT="<your_vast_ai_port>"
REMOTE_DIR="/app/xskt_trainer"
PRIVATE_KEY_PATH="~/.ssh/id_rsa"
# ---------------------

echo "Starting deployment to $REMOTE_HOST:$REMOTE_PORT..."

# 1. Sync the codebase to the remote VM
echo "Syncing files..."
rsync -avz -e "ssh -p $REMOTE_PORT -i $PRIVATE_KEY_PATH -o StrictHostKeyChecking=no" \
  --exclude '.git' \
  --exclude '__pycache__' \
  --exclude 'pgdata' \
  ./ $REMOTE_USER@$REMOTE_HOST:$REMOTE_DIR/

# 2. Execute setup, scraping, and training on the remote VM
echo "Running setup and training on the remote machine..."

ssh -p $REMOTE_PORT -i $PRIVATE_KEY_PATH -o StrictHostKeyChecking=no $REMOTE_USER@$REMOTE_HOST << 'REMOTE_SCRIPT'
  cd /app/xskt_trainer

  # Ensure docker and docker-compose are installed. Assuming an ubuntu-like environment.
  if ! command -v docker-compose &> /dev/null
  then
      echo "Installing docker-compose..."
      apt-get update && apt-get install -y docker-compose
  fi

  # Start the DB and App in detached mode
  echo "Starting docker containers..."
  docker-compose up -d --build

  # Wait for DB to be ready
  echo "Waiting for database to initialize..."
  sleep 10

  # Initialize the DB schema
  echo "Initializing schema..."
  docker-compose exec -T app python init_db.py

  # Optionally run historical scrape (uncomment if you want the VM to scrape before training)
  # echo "Scraping historical data (this may take a while)..."
  # docker-compose exec -T app python scrape.py --historical

  # Run the training script (e.g. for xsmb with markov model)
  echo "Training the model..."
  docker-compose exec -T app python train.py --region xsmb --model-type markov --output-model /app/xsmb_markov.pkl

  echo "Training complete!"
REMOTE_SCRIPT

echo "Deployment and training triggered successfully."
