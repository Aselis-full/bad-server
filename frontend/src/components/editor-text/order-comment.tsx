import DOMPurify from 'dompurify'
import { useEffect, useRef } from 'react'

export default function OrderComment({ value }: { value: string }) {
    const target = useRef<HTMLDivElement>(null)
    useEffect(() => {
        const fragment = DOMPurify.sanitize(value, {
            RETURN_DOM_FRAGMENT: true,
            ALLOWED_TAGS: ['a', 'br', 'div', 'p', 'b', 'strong', 'i', 'em'],
            ALLOWED_ATTR: ['href'],
            ALLOW_DATA_ATTR: false,
        })
        if (fragment) target.current?.replaceChildren(fragment)
    }, [value])
    return <div ref={target} />
}
