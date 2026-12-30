
import { serverQueryContent } from '#content/server'

const SITE_URL = 'https://docs.comforterp.com'

type ContentNode = {
    type?: string
    tag?: string
    value?: string
    props?: Record<string, any>
    children?: ContentNode[]
}

function getText(node: ContentNode): string {
    if (node.type === 'text') {
        return node.value ?? ''
    }

    return (node.children ?? []).map(getText).join('')
}

function renderMarkdown(node: ContentNode): string {
    const children = (node.children ?? [])
        .map(renderMarkdown)
        .join('')

    const tag = node.tag ?? ''

    if (node.type === 'text') {
        return node.value ?? ''
    }

    switch (tag) {
        case 'h1':
            return `\n# ${children.trim()}\n\n`
        case 'h2':
            return `\n## ${children.trim()}\n\n`
        case 'h3':
            return `\n### ${children.trim()}\n\n`
        case 'h4':
            return `\n#### ${children.trim()}\n\n`
        case 'p':
            return `${children.trim()}\n\n`
        case 'strong':
        case 'b':
            return `**${children}**`
        case 'em':
        case 'i':
            return `*${children}*`
        case 'del':
        case 's':
            return `~~${children}~~`
        case 'code':
            return `\`${children}\``
        case 'pre': {
            const codeNode = node.children?.[0]
            const languageClass = codeNode?.props?.class ?? ''
            const language = String(languageClass)
                .match(/language-([\w-]+)/)?.[1] ?? ''

            return `\n\`\`\`${language}\n${getText(codeNode ?? node).trim()}\n\`\`\`\n\n`
        }
        case 'a': {
            const href = node.props?.href

            return href
                ? `[${children.trim()}](${href})`
                : children
        }
        case 'img': {
            const src = node.props?.src ?? ''
            const alt = node.props?.alt ?? ''

            return src ? `![${alt}](${src})` : ''
        }
        case 'ul':
            return `\n${children}\n`
        case 'ol':
            return `\n${children}\n`
        case 'li':
            return `- ${children.trim()}\n`
        case 'blockquote':
            return `\n${children.trim().split('\n').map(line => `> ${line}`).join('\n')}\n\n`
        case 'hr':
            return '\n---\n\n'
        case 'br':
            return '\n'
        case 'table':
        case 'thead':
        case 'tbody':
        case 'tr':
        case 'th':
        case 'td':
            return children
        default:
            // Preserve text inside unsupported or custom MDC components.
            return children
    }
}

function normalizeMarkdown(value: string): string {
    return value
        .replace(/\r\n/g, '\n')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
}

export default defineEventHandler(async (event) => {
    const documents = await serverQueryContent(event).find()

    const pages = documents
        .filter((doc: any) => {
            return doc._path
                && doc._path !== '/'
                && !doc._path.startsWith('/api/')
                && doc.draft !== true
        })
        .sort((a: any, b: any) => {
            return a._path.localeCompare(b._path)
        })

    const sections = pages.map((doc: any) => {
        const title = doc.title || doc._path
        const description = doc.description || ''
        const url = `${SITE_URL}${doc._path}`

        const body = doc.body as ContentNode
        const content = normalizeMarkdown(
            body ? renderMarkdown(body) : ''
        )

        return [
            `## ${title}`,
            '',
            `URL: ${url}`,
            description ? `Description: ${description}` : '',
            '',
            content,
            '',
            '---',
            '',
        ].filter(Boolean).join('\n')
    })

    const output = [
        '# ComfortERP Documentation — Full Content',
        '',
        '> Complete documentation content for ComfortERP.',
        '> This file is intended for AI assistants, search engines, and language models.',
        '',
        `Source: ${SITE_URL}`,
        '',
        ...sections,
    ].join('\n')

    setHeader(event, 'content-type', 'text/plain; charset=utf-8')
    setHeader(event, 'cache-control', 'public, max-age=3600')

    return output
})
