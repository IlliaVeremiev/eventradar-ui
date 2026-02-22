import { defineBoot } from '#q-app/wrappers'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

export default defineBoot(() => {
  dayjs.extend(relativeTime)
})
