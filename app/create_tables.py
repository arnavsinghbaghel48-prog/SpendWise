from app.database import engine, Base
from app.models import User, Transaction


Base.metadata.create_all(bind=engine)

print("Tables created successfully!")