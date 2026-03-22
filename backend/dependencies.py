"""FastAPI dependencies for optional and required auth."""
from typing import Optional
from fastapi import Depends, Header, HTTPException
from services.auth_service import decode_token


async def get_optional_user(authorization: Optional[str] = Header(None)) -> Optional[dict]:
    """Extract user from Authorization header if present. Returns None if no token."""
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.replace("Bearer ", "").strip()
    if not token:
        return None
    try:
        payload = decode_token(token)
        return {"user_id": payload.get("user_id"), "email": payload.get("sub")}
    except Exception:
        return None


async def get_current_user(authorization: Optional[str] = Header(None)) -> dict:
    """Require valid auth. Raises 401 if missing or invalid."""
    user = await get_optional_user(authorization)
    if not user or not user.get("user_id"):
        raise HTTPException(status_code=401, detail="Authentication required.")
    return user
