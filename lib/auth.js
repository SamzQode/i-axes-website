const bcrypt = require("bcryptjs");
const { SignJWT, jwtVerify } = require("jose");
const { connectMongo } = require("./mongodb");
const AdminUser = require("./models/AdminUser");

const SESSION_COOKIE = "bits3_admin_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function getJwtSecret() {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (!secret) {
    throw new Error("ADMIN_JWT_SECRET is not defined in environment variables.");
  }
  return new TextEncoder().encode(secret);
}

async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

async function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

async function createSessionToken(user) {
  return new SignJWT({
    userId: user._id.toString(),
    email: user.email,
    name: user.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getJwtSecret());
}

function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE * 1000,
  };
}

async function getSessionFromRequest(req) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string"
    ) {
      return null;
    }

    return {
      userId: payload.userId,
      email: payload.email,
      name: payload.name,
    };
  } catch {
    return null;
  }
}

async function requireAdminSession(req) {
  const session = await getSessionFromRequest(req);
  if (!session) return null;

  await connectMongo();
  const user = await AdminUser.findById(session.userId).select("_id email name");
  if (!user) return null;

  return {
    userId: user._id.toString(),
    email: user.email,
    name: user.name,
  };
}

async function authenticateAdmin(email, password) {
  await connectMongo();
  const user = await AdminUser.findOne({
    email: email.toLowerCase().trim(),
  }).select("+passwordHash");

  if (!user?.passwordHash) return null;

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) return null;

  return user;
}

module.exports = {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  hashPassword,
  createSessionToken,
  getSessionCookieOptions,
  getSessionFromRequest,
  requireAdminSession,
  authenticateAdmin,
};
