import { apiBaseURL } from '@/config'
import client from './client'

export { login, loginUsingToken, logout }

/**
 * Log in with id and password.
 * @param {String} identifier
 * @param {String} password
 */
const login = ({ identifier, password }) =>
  new Promise((resolve, reject) => {
    client
      .post(`${apiBaseURL}/api/auth/local`, {
        identifier,
        password,
      })
      .then(async (res) => {
        // the answer to signing in does not say which role a person has
        const { jwt } = res.data
        const me = await client.get(
          `${apiBaseURL}/api/users/me?populate=role`,
          { headers: { Authorization: `Bearer ${jwt}` } }
        )
        if (!me.data.role) throw new Error('No role in Studio')
        loginUsingToken(jwt)
        return { ...res, data: { jwt, user: me.data } }
      })
      .then(
        (res) => resolve(res),
        (error) => reject(error)
      )
  })

/**
 * Log in by using JWT for authorization.
 * @param {String} token
 */
const loginUsingToken = (token) =>
  (client.defaults.headers.common['Authorization'] = `Bearer ${token}`)

/**
 * Log out by removing authorization.
 */
const logout = () => delete client.defaults.headers.common['Authorization']
