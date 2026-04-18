import os
import requests
from bs4 import BeautifulSoup
from datetime import datetime, timedelta
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from init_db import XSMBResult, XSMNResult, VietlottResult
import click
import time

# xskt.com.vn uses URLs like /xsmb/ngay-18-4-2023
BASE_URL = 'https://xskt.com.vn'

def get_session():
    db_url = os.environ.get('DATABASE_URL', 'postgresql://xskt_user:xskt_password@localhost:5432/xskt_db')
    engine = create_engine(db_url)
    Session = sessionmaker(bind=engine)
    return Session()

def scrape_xsmb(date_obj, session):
    url = f"{BASE_URL}/xsmb/ngay-{date_obj.day}-{date_obj.month}-{date_obj.year}"
    response = requests.get(url, headers={'User-Agent': 'Mozilla/5.0'})
    if response.status_code != 200:
        return

    soup = BeautifulSoup(response.text, 'html.parser')
    tables = soup.find_all('table', class_='result')
    if not tables:
        return

    # Simple parse based on xskt table structure
    for tr in tables[0].find_all('tr'):
        cells = tr.find_all(['th', 'td'])
        if len(cells) >= 2:
            prize_name = cells[0].get_text(strip=True)
            numbers = cells[1].get_text(separator=' ', strip=True).split(' ')
            if prize_name in ['ĐB', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7'] or prize_name.isdigit():
                # For multiple numbers in one prize category
                for num in numbers:
                    if num.isdigit() and len(num) > 1: # Basic validation to avoid picking up single digit dau/duoi
                        result = XSMBResult(date=date_obj, prize=prize_name, number=num)
                        session.add(result)
    session.commit()

def scrape_xsmn(date_obj, session):
    url = f"{BASE_URL}/xsmn/ngay-{date_obj.day}-{date_obj.month}-{date_obj.year}"
    response = requests.get(url, headers={'User-Agent': 'Mozilla/5.0'})
    if response.status_code != 200:
        return

    soup = BeautifulSoup(response.text, 'html.parser')
    tables = soup.find_all('table', class_='result')
    if not tables:
        return

    table = tables[0]

    # Get provinces
    provinces = []
    headers = table.find_all('th')
    for th in headers:
        text = th.get_text(strip=True)
        if text and text not in ['ĐẦU', 'ĐUÔI', 'Giải']:
            provinces.append(text)

    for tr in table.find_all('tr'):
        cells = tr.find_all(['th', 'td'])
        if len(cells) >= len(provinces) + 1:
            prize_name = cells[0].get_text(strip=True)
            if 'G' in prize_name or 'ĐB' in prize_name or prize_name.isdigit():
                for idx, province in enumerate(provinces):
                    if idx + 1 < len(cells):
                        numbers = cells[idx + 1].get_text(separator=' ', strip=True).split(' ')
                        for num in numbers:
                            if num.isdigit() and len(num) > 1:
                                result = XSMNResult(date=date_obj, province=province, prize=prize_name, number=num)
                                session.add(result)
    session.commit()

def scrape_vietlott(date_obj, session):
    # Vietlott is different format, usually on specific days. Mega 6/45 is wed, fri, sun. Power 6/55 is tue, thu, sat.
    # It might be easier to scrape the main vietlott page for specific dates or 30 days.
    # To keep this script simpler and focused on structure, here is a stub that could parse mega/power
    categories = ['mega-6-45', 'power-6-55']
    for cat in categories:
        url = f"{BASE_URL}/ket-qua-xo-so-vietlott/{cat}/ngay-{date_obj.day}-{date_obj.month}-{date_obj.year}.html"
        response = requests.get(url, headers={'User-Agent': 'Mozilla/5.0'})
        if response.status_code != 200:
            continue

        soup = BeautifulSoup(response.text, 'html.parser')
        # Typical vietlott result contains balls in <span>
        balls = soup.find_all('span', class_='vllong-bo') # Assuming some class, we can refine this later
        if balls:
            numbers = [b.get_text(strip=True) for b in balls]
            result = VietlottResult(date=date_obj, category=cat, numbers=','.join(numbers))
            session.add(result)
    session.commit()

@click.command()
@click.option('--historical', is_flag=True, help='Scrape data for the last 3 years.')
@click.option('--daily', is_flag=True, help='Scrape data for today only.')
def main(historical, daily):
    session = get_session()

    if historical:
        end_date = datetime.now().date()
        start_date = end_date - timedelta(days=3 * 365)
        current_date = start_date

        while current_date <= end_date:
            print(f"Scraping data for {current_date}...")
            scrape_xsmb(current_date, session)
            scrape_xsmn(current_date, session)
            scrape_vietlott(current_date, session)
            current_date += timedelta(days=1)
            time.sleep(1) # sleep to prevent rate limiting

    elif daily:
        current_date = datetime.now().date()
        print(f"Scraping daily data for {current_date}...")
        scrape_xsmb(current_date, session)
        scrape_xsmn(current_date, session)
        scrape_vietlott(current_date, session)
    else:
        print("Please provide either --historical or --daily flag.")

if __name__ == '__main__':
    main()
