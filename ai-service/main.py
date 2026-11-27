from fastapi import FastAPI

from app.api.predict import router as predict_router

from app.api.health import router as health_router


app = FastAPI(

    title="Vyuha AI",

    version="1.0"

)


app.include_router(

    predict_router

)

app.include_router(

    health_router

)


@app.get("/")

def home():

    return {

        "message":

        "Vyuha AI Engine Running"

    }