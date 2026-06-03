## TrailMates ##

#### Tech Stack ####
* NodeJS
* Sqlite3
* EJS
* Typescript
* Bootstrap, Flatpickr, Leaflet & Geoapify routing

#### Building and Running the App ####
* Run ```npm i``` from the project directory to install all the node packages.
* Run ```npm run dev``` to start serving the web app (Access via https://localhost:3000) in development mode
* Run ```npm start``` to start serving the BUILT web app (Access via https://localhost:3000) from dist folder


### Project Layout ###
  ```
  TrailMates
   |__ public
      |__ css/
      |__ images/
      |__ scripts/
   |__ src
      |__ config/
      |__ controllers/
      |__ database/
         |__ entities/
         |__ seeding/
         |__ migrations/
      |__ routes/
      |__ types/
      |__ utils/
      |__ views/
      |__ data-source.ts
      |__ index.ts
   |__ scripts/
   |__ .env
   |__ app.js (Express Backend)
   |__ package.json
   |__ Dockerfile
   |__ docker-compose.yml
  
  ```