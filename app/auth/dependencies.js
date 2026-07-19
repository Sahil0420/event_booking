export function requireRole(allowedRole) {
    return (req, res, next) => {
        const userId = req.headers['x-user-id'];
        const userRole = req.headers['x-user-role'];

        if (!userId || !userRole) {
            return res.status(401).json({ error: "Authentication credentials missing from headers." });
        }

        if (userRole !== allowedRole) {
            return res.status(403).json({ error: `Forbidden: Requires access level '${allowedRole}'.` });
        }

        req.user = { id: parseInt(userId, 10), role: userRole };
        next();
    };
}

