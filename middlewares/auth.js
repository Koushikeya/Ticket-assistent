import jwt from "jsonwebtoken"

const authenticate = async(req, res, next) => {
    const token = req.headers.authorize.split(" ")[1]
    if (!token) return res.status(401).json({error: "unauthorized"})

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded
        next() 
    } catch (error) {
        res.status(401).json({error: "unauthorized", details: error.message})

    }
}