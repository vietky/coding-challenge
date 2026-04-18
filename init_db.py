import os
from sqlalchemy import create_engine, Column, Integer, String, Date
from sqlalchemy.orm import declarative_base

Base = declarative_base()

class XSMBResult(Base):
    __tablename__ = 'xsmb_results'
    id = Column(Integer, primary_key=True)
    date = Column(Date, nullable=False)
    prize = Column(String, nullable=False)
    number = Column(String, nullable=False)

class XSMNResult(Base):
    __tablename__ = 'xsmn_results'
    id = Column(Integer, primary_key=True)
    date = Column(Date, nullable=False)
    province = Column(String, nullable=False)
    prize = Column(String, nullable=False)
    number = Column(String, nullable=False)

class VietlottResult(Base):
    __tablename__ = 'vietlott_results'
    id = Column(Integer, primary_key=True)
    date = Column(Date, nullable=False)
    category = Column(String, nullable=False) # e.g. mega 6/45, power 6/55
    numbers = Column(String, nullable=False) # comma separated

def init_db():
    db_url = os.environ.get('DATABASE_URL', 'postgresql://xskt_user:xskt_password@localhost:5432/xskt_db')
    engine = create_engine(db_url)
    Base.metadata.create_all(engine)
    print("Database initialized successfully.")

if __name__ == '__main__':
    init_db()
