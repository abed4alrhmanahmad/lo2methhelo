import { getCustomerSession, COOKIE_NAME } from '../auth/customer-sessions.js'
import { fail } from '../utils/http.js'

// Requires a valid CUSTOMER session; attaches req.customer and req.customerToken.
// Never grants admin access — it reads only the customer session cookie/table.
export async function requireCustomer(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME]
    const session = await getCustomerSession(token)
    if (!session) return fail(res, 401, 'Authentication required')
    req.customer = session
    req.customerToken = token
    next()
  } catch (err) {
    next(err)
  }
}

// Does NOT require auth. If a valid customer session exists, attaches req.customer.
// Used by checkout so logged-in orders can be linked while guest checkout still works.
export async function optionalCustomer(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME]
    const session = await getCustomerSession(token)
    if (session) { req.customer = session; req.customerToken = token }
    next()
  } catch (err) {
    next(err)
  }
}
