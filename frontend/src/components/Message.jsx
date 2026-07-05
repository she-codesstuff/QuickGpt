import Markdown from 'react-markdown'

const Message = ({ message }) => {
  const sources = message.sources ? JSON.parse(message.sources) : null

  return (
    <div className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-2xl p-3 rounded-lg ${message.role === 'user' ? 'bg-purple-700' : 'bg-gray-800'}`}>
        <div className="prose prose-invert prose-sm max-w-none">
          <Markdown>{message.content}</Markdown>
        </div>
        {sources && sources.length > 0 && (
          <div className="mt-2 pt-2 border-t border-gray-700 text-xs text-gray-400">
            Sources: {sources.map((s) => s.filename).join(', ')}
          </div>
        )}
      </div>
    </div>
  )
}

export default Message
