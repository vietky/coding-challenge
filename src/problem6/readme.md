# scoreboard specification

### Software Requirements

1. We have a website with a score board, which shows the top 10 user’s scores.
2. We want live update of the score board.
3. User can do an action (which we do not need to care what the action is), completing this action will increase the user’s score.
4. Upon completion the action will dispatch an API call to the application server to update the score.
5. We want to prevent malicious users from increasing scores without authorisation.

### Overview Architecture



### Deployment & API Specification
- WebApp (Frontend)
- Application Server (API Server)
    - JWT authentication middleware
    - POST /action { user_id, action_type, auth_token }
    - GET /leaderboard: get top 10 user's scores

- WebSocketService
    - notify subscribed users to reload /leaderboard

- Kafka Cluster
    - Kafka Topics:
        - user_actions
            - key: user_id
            - value: { action_type, timestamp }
        - user_action_counts:
            - compacted topic
            - key: user_id
            - value: { total_count }

- Kafka Streams (Aggregator)
    - input topic: user_actions
    - output topic: user_action_counts
    - logic:
        - for each user_id, maintain a count of actions
        - periodically (e.g., every minute) emit the current count to user_action_counts topic
- Redis
    - store: user_id -> score
    - sorted set: leaderboard (score, user_id)

### sequence diagram
<!-- include sequence.svg here -->
![sequence](sequence.svg)

### improvement
- for leaderboard history statistics, we can store periodic snapshots of the leaderboard (using Kafka Streams windowing) in a persistent columnar database like ClickHouse or TimescaleDB
- for better fault tolerance, we can deploy multiple instances of Kafka Streams and Redis with replication
- for better security, we can implement rate limiting on the API server to prevent abuse
- for better scalability, we can shard the Redis database based on user_id ranges or use Redis Cluster to distribute the load across multiple nodes