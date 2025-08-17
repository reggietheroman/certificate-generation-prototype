# Certificate Generation

A simple protoype to create image certificates based on variable data and an image template.

## Requirements

### Initial
- accept a POST request `generate` that takes no body parameters
- `generate` request calls a function that does the ff:
   1. takes a local webp image called certificate-template
   2. creates a new image certificate-${fullName} and writes the value of variable fullName onto the image
   3. saves the new image certificate-${fullName}

### Improvements
- accept a POST request generate-certificate that takes an authorization header
- the generate-certificate endpoint should call a function validate that the user is a valid firebase authentication user
- if the user is a valid firebase user, generate-certificate endpoint should call a function that fetches the members collection from firebase firestore

## Run

`npm start`

## Try it out

```
curl -X POST http://localhost:3000/generate
```

## To Do

### Original scope
- [x] create `generate` POST request
- [x] create function to generate the new certificate based on the template
- [x] create function to generate the overlay that contains the variable text

### Scope creep
