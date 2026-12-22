# RoomMitra frontend

The React frontend uses Vite, Tailwind and the existing GraphQL and STOMP clients. Install the locked dependencies with npm.

```sh
npm ci
npm run dev
```

The default API host is http://localhost:8080. To configure a different backend, copy .env.example to .env.local and edit the values. The regular development server uses the real application provider.

## Local visual preview

```sh
npm run dev -- --mode visual-preview
```

Use the local URL printed by Vite. Try /rooms, /results, /detail, /mess, /list-room, /list-mess, /map, /wishlist, /inbox, /notifications, /profile and /auth. For a guest profile use /profile?guest=1. For empty inventory try /results?empty=1. Profile → My Posts opens the listing management controls.

This explicit development mode uses the production pages and dialogs with in-memory sample records. Test only with fictitious information. Authentication, verification codes, uploads, publication, edits, deletion, messages, visits, ratings and enquiries are simulated. No actual booking, message, review, report or account change is made. Reload to reset the session. Local preview photography is stored under src/preview/photos. Each file name is the Unsplash photo identifier used at https://images.unsplash.com/photo-<identifier>.

## Production

```sh
npm run build
npm run preview
```

The build writes dist. The production preview serves that build and uses the configured backend. The visual preview data, assets and development action modules are excluded. For deep links, route client-side paths to index.html as in vercel.json.

## Interface

The approved discovery styles are in src/theme/discovery.css. Additional page layouts, dialogs and responsive rules are in src/theme/workspace.css. Dialog focus management is in src/components/ui/ModalFrame.jsx. The location view retains the existing approximate pin positions and radius controls. It is a schematic view, unsuitable for directions.
