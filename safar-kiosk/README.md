# Safar Metro: touchscreen ticket kiosk concept

An interactive ticket kiosk for a city metro, designed for a portrait (9:16) touchscreen. Plain HTML, CSS and JS, with no dependencies.

> The network, fares and branding are fictional. Station names are Lucknow neighbourhoods. Demo only: no real payments, and the QR codes are not scannable.

![Home](assets/2-home.png)

## Features
- **Attract screen** with a language choice (English / हिंदी)
- **Route planning**: Dijkstra's algorithm over a 3-line network, with interchange penalties, stops, travel time, distance and distance-based fares
- **Destination search** with an on-screen keyboard, or pick a station on the map
- **Journey review**: the route is highlighted on the map, with a step-by-step timeline, adults/children and single/return
- **Payment**: UPI QR with a countdown, card tap, or cash with change calculation (all simulated)
- **Printed QR ticket** animation
- **Card recharge** flow with balance
- **Live metro map** with moving trains and station facilities
- **Live departures board** with countdowns
- **Accessibility**: larger text, high contrast, read-aloud (Web Speech API)
- **Idle timeout**: after 60 s of inactivity it asks "Are you still there?", then resets

![Review](assets/4-review.png) ![Map](assets/7-map-hi.png)
