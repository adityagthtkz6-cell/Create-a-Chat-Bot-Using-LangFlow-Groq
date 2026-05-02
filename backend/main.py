from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

load_dotenv()

app = FastAPI(title="LangFlow Groq Chatbot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GROQ_API_KEY = os.getenv("GROQ_API_KEY")


class Message(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    messages: List[Message]
    system_prompt: str = "You are a helpful, friendly AI assistant. Respond concisely and clearly."
    model: str = "llama3-8b-8192"
    temperature: float = 0.7


class ChatResponse(BaseModel):
    reply: str
    model: str


def build_llm(model: str, temperature: float) -> ChatGroq:
    if not GROQ_API_KEY:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY not set in environment.")
    return ChatGroq(
        api_key=GROQ_API_KEY,
        model_name=model,
        temperature=temperature,
    )


def convert_messages(messages: List[Message]):
    converted = []
    for msg in messages:
        if msg.role == "user":
            converted.append(HumanMessage(content=msg.content))
        elif msg.role == "assistant":
            converted.append(AIMessage(content=msg.content))
    return converted


@app.get("/")
def root():
    return {"status": "ok", "message": "LangFlow Groq Chatbot API is running."}


@app.get("/models")
def get_models():
    return {
        "models": [
            {"id": "llama-3.1-8b-instant", "name": "LLaMA 3.1 8B"},
            {"id": "llama-3.3-70b-versatile", "name": "LLaMA 3.3 70B"},
            {"id": "mixtral-8x7b-32768", "name": "Mixtral 8x7B"},
            {"id": "gemma2-9b-it", "name": "Gemma 2 9B"},
        ]
    }


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        llm = build_llm(request.model, request.temperature)

        prompt = ChatPromptTemplate.from_messages([
            ("system", request.system_prompt),
            MessagesPlaceholder(variable_name="history"),
            ("human", "{input}"),
        ])

        history = convert_messages(request.messages[:-1])
        user_input = request.messages[-1].content if request.messages else ""

        chain = prompt | llm
        response = chain.invoke({"history": history, "input": user_input})

        return ChatResponse(reply=response.content, model=request.model)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
