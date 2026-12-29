"""Small standard-library client. Never retries a billable request."""
import json
import re
import urllib.request
import urllib.error
class DocPrepError(Exception):
    def __init__(self, status, code):
        super().__init__(f"DocPrep request failed (HTTP {status}, {code})")
        self.status, self.code = status, code
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None
def prepare(host, api_key, html, *, timeout=15, opener=None, **options):
    if not isinstance(host, str) or not re.fullmatch(r"[a-z0-9-]+\.p\.rapidapi\.com", host):
        raise ValueError("Use the exact RapidAPI hostname from the listing.")
    if not isinstance(api_key, str) or not api_key.strip() or any(c in api_key for c in "\r\n"):
        raise ValueError("RapidAPI API key required.")
    if not isinstance(html, str) or not html.strip():
        raise ValueError("Nonempty HTML required.")
    if len(html.encode("utf-8")) > 24576:
        raise ValueError("HTML exceeds 24576 UTF-8 bytes.")
    body = json.dumps({"html":html, **options}, ensure_ascii=False).encode("utf-8")
    if len(body) > 65536:
        raise ValueError("Request exceeds 65536 UTF-8 bytes.")
    if not isinstance(timeout,(int,float)) or not 0 < timeout <= 60:
        raise ValueError("Invalid timeout.")
    request = urllib.request.Request("https://"+host+"/v1/prepare", data=body, method="POST",
        headers={"Content-Type":"application/json","X-RapidAPI-Key":api_key,"X-RapidAPI-Host":host})
    opener = opener or urllib.request.build_opener(NoRedirect())
    try:
        with opener.open(request, timeout=timeout) as response:
            status = response.status
            data = json.load(response)
    except urllib.error.HTTPError as exc:
        with exc:
            try:
                error=json.load(exc)
                code=error.get("error",{}).get("code","http_error")
            except (ValueError, AttributeError):
                code="http_error"
        raise DocPrepError(exc.code,code) from None
    except (ValueError, UnicodeError):
        raise DocPrepError(0,"invalid_response") from None
    if not isinstance(data, dict) or not isinstance(data.get("markdown"),str) or not isinstance(data.get("chunks"),list) or data.get("untrustedContent") is not True:
        raise DocPrepError(status,"invalid_response")
    return data
