# BlogApp REST API

A powerful and flexible REST API for a blogging platform built with Express.js, MongoDB, and JWT authentication.

## Purpose of the Application

The BlogApp REST API provides the backend services for a modern blogging platform, handling user authentication, post and comment management, and other core functionalities through a clean, RESTful interface.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login a user

### Posts
- `GET /api/posts` - Get all posts (with pagination and search)
- `GET /api/posts/:id` - Get a specific post
- `POST /api/posts` - Create a new post (auth required)
- `PUT /api/posts/:id` - Update a post (auth required)
- `DELETE /api/posts/:id` - Delete a post (auth required)

### Comments
- `GET /api/posts/:postId/comments` - Get all comments for a post
- `GET /api/comments/:id` - Get a specific comment
- `POST /api/posts/:postId/comments` - Add a comment to a post
- `PUT /api/comments/:id` - Update a comment (auth required)
- `DELETE /api/comments/:id` - Delete a comment (auth required)

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get a specific user
- `POST /api/users` - Create a user
- `PUT /api/users/:id` - Update a user (auth required)
- `DELETE /api/users/:id` - Delete a user (auth required)

## How to Contribute

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-branch`
3. Make your changes and commit them: `git commit -m 'Add new feature'`
4. Push to your branch: `git push origin feature-branch`
5. Submit a pull request

Please ensure your code follows the existing style patterns and includes appropriate tests.

## Features

- **User Authentication**: JWT-based authentication system
- **Role-based Access Control**: Different permissions for different user roles
- **CRUD Operations**: Complete operations for posts, comments, and users
- **Validation**: Input validation using express-validator
- **Pagination**: Efficient data retrieval with page limits
- **Search**: Query filtering for content discovery
- **Error Handling**: Consistent error responses

## Dependencies

This API relies on the following key dependencies:

### Core Dependencies
- **express**: Fast, unopinionated web framework for Node.js
- **mongoose**: MongoDB object modeling tool
- **jsonwebtoken**: Implementation of JSON Web Tokens
- **bcryptjs**: Library for hashing and comparing passwords
- **dotenv**: Module to load environment variables from .env file

### Validation & Security
- **express-validator**: Middleware for input validation
- **helmet**: Helps secure Express apps with various HTTP headers
- **cors**: Package for providing Connect/Express middleware for CORS

### Development Dependencies
- **nodemon**: Utility that monitors for changes and automatically restarts server
- **morgan**: HTTP request logger middleware for node.js

To install these dependencies, run:

```bash
npm install express mongoose jsonwebtoken bcryptjs dotenv express-validator helmet cors
npm install --save-dev nodemon morgan
Application Architecture
The API follows a layered architecture pattern:

Routes: Define API endpoints and request handling
Controllers: Implement business logic and data processing
Models: Define data structures and database schemas
Middleware: Handle cross-cutting concerns like authentication and validation

The separation of concerns allows for maintainable, testable code with clear responsibilities.
Reporting Issues
If you encounter any issues, please report them on the GitHub issues page with:

A clear description of the problem
Steps to reproduce
Expected vs. actual behavior
Environment details (Node.js version, etc.)

License
This project is licensed under the MIT License - see the LICENSE file for details.