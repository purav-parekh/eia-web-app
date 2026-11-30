In the U.S. Energy Information Administration (EIA) API v2, the X-Params HTTP header lets you pass query parameters as a JSON-encoded string inside a GET request. This avoids hitting URL length limits when filtering across many facets or series IDs.
You can review the official specification in EIA's API Technical Documentation.

Key Rules & Structure

• Header Format: Set the X-Params header to a single-line JSON string representing your query parameters.
• API Key Placement: Per EIA's documentation, api_key cannot be placed inside X-Params. Pass api_key as a URL query parameter (or via the X-Api-Key header).
• Supported Keys: All standard data query parameters work inside the X-Params JSON object, including frequency, data, facets, start, end, sort, offset, and length.

JSON Payload Schema

When using X-Params, array-style URL parameters (like data[0]=value or facets[seriesId][]=...) convert into standard JSON arrays and nested objects:
json
{
"frequency": "monthly",
"data": ["price", "revenue"],
"facets": {
"stateid": ["CO", "MD"],
"sectorid": ["RES"]
},
"start": "2025-01",
"end": "2026-01",
"sort": [
{
"column": "period",
"direction": "desc"
}
],
"offset": 0,
"length": 5000
}
Use code with caution.

Example Implementation (Python)

python
import json
import requests

url = "https://api.eia.gov/v2/electricity/retail-sales/data/"
params = {"api_key": "YOUR_EIA_API_KEY"}

x_params = {
"frequency": "monthly",
"data": ["price"],
"facets": {
"stateid": ["CO"],
"sectorid": ["RES"]
},
"sort": [{"column": "period", "direction": "desc"}],
"offset": 0,
"length": 12
}

headers = {
"X-Params": json.dumps(x_params)
}

response = requests.get(url, params=params, headers=headers)
data = response.json()
Use code with caution.

Troubleshooting Tips

• Echo Verification: Every API response includes a "request" block that echoes back how the server parsed your parameters—check this object to confirm X-Params was read properly.
• Row Caps: Even when using X-Params, JSON responses are capped at 5,000 rows per request (and XML at 300 rows). Use offset and length to paginate larger datasets.
