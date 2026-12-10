# Stay Thailand

**Find a hotel in Thailand that fits the trip**: the view you want to wake up to (river, garden, city skyline, sea), a pool or rooftop, high floors, your budget, and a short walk to BTS/MRT.

**Live: [stay-thailand.pages.dev](https://stay-thailand.pages.dev)**

Stay Thailand is a hotel finder for Bangkok and the rest of Thailand, in English and Thai. You fill in a "check-in card" (trip type, view, must-haves, budget, stars, near a station, high floors) and it ranks 86 hand-picked hotels with a match score and the reasons behind it. A map adds 3,141 more hotels from Wikidata.

It is part of a small network of sites:

- [Kafé Thailand](https://kafe-thailand.pages.dev) - cafés near each hotel
- [Metro Buddy](https://metro-buddy.pages.dev) - the BTS/MRT route to each Bangkok hotel, and "hotels near this station"
- [Thai Trips](https://thai-trips.pages.dev) - trains, buses and vans to the city each hotel is in

Built with plain HTML, CSS and JavaScript: no framework, no build step, no API keys. I built it as a final-year IT portfolio project.

## Features

- **Lacquer and gold design.** Inspired by lai rod nam (gold leaf on black lacquer): Bodoni Moda and Anuphan type (Chonburi for Thai headings), a Wat Arun hero, free photos from Wikimedia Commons: 82 hotels show their own photo, every other hotel shows a credited photo of a real place close by (a temple, beach, park or market), labelled with its name and distance. Motion respects reduced-motion settings.
- **Check-in card finder.** 8 trip types, 6 views, 14 must-haves, budget bands, star rating, "walk to BTS/MRT" and "high floors". Results show as photo cards with the match on a red lacquer seal.
- **Honest prices.** Each hotel has a price band (the usual lowest nightly rate for a standard room). The Live prices buttons open Agoda, Booking.com and Google Hotels with your dates filled in, because real rates change every day.
- **Room wishes.** No site can guarantee a high floor or a garden view: the hotel assigns rooms at check-in. So the site writes a polite request note (high floor, quiet room, river view, twin beds, early check-in…) in English and Thai, ready to copy into an email or the booking's special requests box.
- **Nearest station** for every Bangkok hotel, with line colour and walking time, worked out from Metro Buddy's station data.
- **Map** (Leaflet, loaded only when asked) with the hand-picked hotels and, optionally, 3,141 more from Wikidata.
- **Shareable searches**: every search is in the address, so a link reopens it.
- **Links in from the other sites**: `#st=<station id>` (hotels near a station), `#near=lat,lng&nn=Name` (hotels near a place) and `#p=<province id>`.
- **Saved hotels** kept in the browser, Thai/English switch, keyboard friendly, respects reduced motion, mobile first.

## How the matching works

Each trip type a hotel suits is worth 10 points, each view 8, each must-have 6 and "high floors" 6. Being within 800 m of a BTS/MRT station adds 3. The match is the points earned out of the most possible. Must-haves, budget, stars, area, "near a station" and "high floors" are filters; trip type and view rank the results.

## Data

- `data/hotels.json`: 86 hand-picked hotels, made by `tools/build_data.py` from `tools/picks.py`. Facts (views, pool, rooftop, spa, gardens, boats, heritage) come from the hotels' own sites and public guides, and each hotel lists its sources. Descriptions are my own writing.
- Locations: Wikidata (CC0) and OpenStreetMap via Nominatim (© OpenStreetMap contributors, ODbL).
- `data/more.json`: 3,141 more hotels with a location on Wikidata (query of 10 December 2026), some with floors and room counts.
- `data/stations.json`: BTS, MRT, ARL and SRT stations from Metro Buddy.

## Run it locally

```
python3 -m http.server 8000
```

then open http://localhost:8000.

## Licence

All rights reserved. See [LICENSE](LICENSE).
