import jwt from "jsonwebtoken";

export const protectedRoute = (req, res, next) => {
	try {
		let token;

		// 1. Bearer token in Authorization header
		const authHeader = req.headers.authorization || req.headers.Authorization;
		if (authHeader && authHeader.startsWith("Bearer ")) {
			token = authHeader.split(" ")[1];
		}

		// 2. token or jwt in Cookie header (manual parse if cookie-parser not used)
		if (!token && req.headers.cookie) {
			const cookies = Object.fromEntries(
				req.headers.cookie.split(";").map((c) => {
					const [k, ...v] = c.trim().split("=");
					return [k, decodeURIComponent(v.join("="))];
				})
			);
			token = cookies.token || cookies.jwt;
		}

		if (!token) return res.status(401).json({ message: "Not authorized, token missing" });

		const decoded = jwt.verify(token, process.env.JWT_SECRET);
		req.userId = decoded.userId || decoded.id || decoded._id;
		next();
	} catch (error) {
		console.error("protectedRoute error:", error);
		return res.status(401).json({ message: "Not authorized, token invalid" });
	}
};

export default protectedRoute;

