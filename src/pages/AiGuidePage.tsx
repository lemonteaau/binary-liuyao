import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CopyButton } from '@/components/CopyButton'
import { SupportNudge } from '@/components/SupportNudge'
import { GUIDE_INDEX_PATH, guidePath } from '@/data/guides'
import { DEFAULT_AI_INSTRUCTION, DEFAULT_AI_INSTRUCTION_EN } from '@/formatters/rawText'
import { trackEvent } from '@/lib/analytics'
import { localizePath, useLocale } from '@/lib/i18n'
import { useSettings } from '@/store/settings'

const SKILL_REPOSITORY =
  'https://github.com/lemonteaau/liuyao-eight-lesson-interpreter'
const SKILL_DOWNLOAD = `${SKILL_REPOSITORY}/archive/refs/heads/main.zip`
const AI_PROMPT_ZH = '请调用六爻skill，根据以上六爻排盘进行分析，要分析的问题是：'
const AI_PROMPT_EN = 'Please invoke the Liu Yao skill to analyze the chart above. My question is:'
const AGENT_INSTALL_PROMPT_ZH = `请帮我安装这个 Agent Skill：
${SKILL_REPOSITORY}

请使用当前 Agent 支持的用户级 Skill 安装方式，完整安装仓库里的 SKILL.md、references 和配套文件。安装完成后检查它能否被发现，并告诉我下一条消息该怎样调用它。`
const AGENT_INSTALL_PROMPT_EN = `Please install this Agent Skill for me:
${SKILL_REPOSITORY}

Use the user-level Skill installation method supported by this Agent to install SKILL.md, references, and companion files completely. After installing, verify it can be discovered and tell me how to invoke it in my next message.`

type GuideShotProps = {
  src: string
  alt: string
  caption?: string
  width: number
  height: number
  size?: 'compact' | 'medium' | 'full'
  eager?: boolean
}

export function AiGuidePage() {
  const locale = useLocale()
  const isEn = locale === 'en'
  const { settings, setAiInstruction, setAiInstructionPrompt } = useSettings()
  const [confirmOverwrite, setConfirmOverwrite] = useState(false)
  const targetPrompt = isEn ? AI_PROMPT_EN : AI_PROMPT_ZH
  const agentInstallPrompt = isEn ? AGENT_INSTALL_PROMPT_EN : AGENT_INSTALL_PROMPT_ZH
  const isAiGuideConfigured = settings.aiInstruction
    && settings.aiInstructionPrompt === targetPrompt

  function applyAiGuideSettings(source: 'direct' | 'overwrite') {
    setAiInstructionPrompt(targetPrompt)
    setAiInstruction(true)
    setConfirmOverwrite(false)
    trackEvent('成功设置AI解卦', {
      设置来源: source === 'direct' ? '直接设置' : '覆盖设置',
    })
  }

  function requestAiGuideSetup() {
    const currentPrompt = settings.aiInstructionPrompt.trim()
    const hasCustomPrompt = currentPrompt.length > 0
      && currentPrompt !== DEFAULT_AI_INSTRUCTION
      && currentPrompt !== DEFAULT_AI_INSTRUCTION_EN
      && currentPrompt !== AI_PROMPT_ZH
      && currentPrompt !== AI_PROMPT_EN

    trackEvent('点击设置AI解卦', { 是否需要确认: hasCustomPrompt })

    if (hasCustomPrompt) {
      setConfirmOverwrite(true)
      return
    }

    applyAiGuideSettings('direct')
  }

  function confirmAiGuideOverwrite() {
    trackEvent('确认覆盖AI解卦设置')
    applyAiGuideSettings('overwrite')
  }

  function cancelAiGuideOverwrite() {
    trackEvent('取消覆盖AI解卦设置')
    setConfirmOverwrite(false)
  }

  const homePath = localizePath('/', locale)
  const settingsPath = localizePath('/settings', locale)
  const guideIndexPath = localizePath(GUIDE_INDEX_PATH, locale)

  return (
    <article className="ai-guide pt-6 text-base leading-relaxed">
      <header className="ai-guide-hero">
        <p className="ai-guide-kicker">HEX//64 × AI</p>
        <h1>{isEn ? 'AI Reading Guide' : 'AI解卦教程'}</h1>
        <p>
          {isEn
            ? 'Step-by-step walkthrough using ChatGPT web (or coding agents) together with our open-source "Eight-Lesson Liu Yao Interpreter" Skill to analyze HEX//64 charts.'
            : '本教程以ChatGPT网页端和站长自行蒸馏的「八讲六爻解读」Skill为例，展示如何用AI解卦。'}
        </p>
        <div className="ai-guide-actions">
          <a className="btn btn-primary" href={SKILL_DOWNLOAD}>
            {isEn ? 'Download Liu Yao Skill' : '下载六爻Skill'}
          </a>
          <Link className="btn" to={homePath}>
            {isEn ? 'Start Casting' : '开始起卦'}
          </Link>
        </div>
      </header>

      <section className="ai-guide-agent-install ai-guide-agent-install--top" aria-labelledby="agent-install-title">
        <div className="ai-guide-agent-install-heading">
          <p className="ai-guide-kicker">CODE AGENT</p>
          <div className="ai-guide-agent-title-row">
            <h2 id="agent-install-title">{isEn ? 'Install into Code Agents' : '一键安装到Agent'}</h2>
            <div
              className="ai-guide-agent-logos"
              aria-label={isEn ? 'Supports Codex, Claude Code, and OpenCode agents' : '支持 Codex、Claude Code 和 OpenCode等Agents'}
            >
              <img className="ai-guide-agent-logo--monochrome" src="/agent-icons/codex.svg" alt="Codex" title="Codex" width="36" height="36" />
              <img src="/agent-icons/claude-code.svg" alt="Claude Code" title="Claude Code" width="36" height="36" />
              <img className="ai-guide-agent-logo--monochrome" src="/agent-icons/opencode.svg" alt="OpenCode" title="OpenCode" width="36" height="36" />
            </div>
          </div>
        </div>
        <CopyButton
          label={isEn ? 'Copy Install Prompt' : '复制安装指令'}
          getText={() => agentInstallPrompt}
          className="ai-guide-agent-copy"
          onCopyAttempt={() => trackEvent('点击复制Agent安装指令')}
          onCopied={() => trackEvent('成功复制Agent安装指令')}
        />
      </section>

      <GuideStep
        number="01"
        title={isEn ? 'Install the Liu Yao Interpreter Skill' : '安装「八讲六爻解读」Skill'}
        tag={isEn ? 'First Time' : '首次使用'}
      >
        {isEn ? (
          <>
            <p>
              Download the <a href={SKILL_DOWNLOAD}>Skill ZIP archive</a>. The full source is open on{' '}
              <a href={SKILL_REPOSITORY} target="_blank" rel="noreferrer">GitHub</a>.
            </p>
            <p>
              In ChatGPT web, open <b>Plugins</b> in the sidebar, switch to <b>Skills</b> at the top, and click the plus (+) button on the right.
            </p>
          </>
        ) : (
          <>
            <p>
              先点击下载站长整理的<a href={SKILL_DOWNLOAD}>
                Skill压缩包
              </a>。项目已开源在
              <a href={SKILL_REPOSITORY} target="_blank" rel="noreferrer">
                GitHub 仓库
              </a>。
            </p>
            <p>
              回到 ChatGPT 网页端，从左侧进入 <b>Plugins</b>，切换到顶部的 <b>Skills</b>，
              然后点击右侧的加号。
            </p>
          </>
        )}
        <GuideShot
          src="/tutorial/01-open-skills.png"
          alt={isEn
            ? 'ChatGPT web UI highlighting Plugins, Skills, and the plus button'
            : 'ChatGPT 网页端依次标出 Plugins、Skills 和加号按钮'}
          width={2458}
          height={1124}
        />
        <p>
          {isEn
            ? <>Choose <b>Upload from your computer</b> and select the ZIP archive you just downloaded.</>
            : <>在弹出的菜单里选择 <b>Upload from your computer</b>，上传刚下载的 ZIP 文件。</>}
        </p>
        <GuideShot
          src="/tutorial/02-upload-skill.png"
          alt={isEn
            ? 'ChatGPT Skills upload menu highlighting Upload from your computer'
            : 'ChatGPT Skills 的新增菜单，其中 Upload from your computer 被标出'}
          caption={isEn ? 'Upload the ZIP directly — no need to unzip first.' : '直接上传 ZIP，不需要先解压。'}
          width={612}
          height={396}
          size="compact"
        />
        <p>
          {isEn
            ? 'Once the skill appears in your Skills list, installation is complete. It loads a consistent traditional Liu Yao analysis workflow into your chats automatically.'
            : '列表中出现「八讲六爻解读」，就说明安装完成。Skill会把固定的六爻解读规则带进对话，不必每次重新解释一遍。'}
        </p>
        <GuideShot
          src="/tutorial/04-skill-installed.png"
          alt={isEn
            ? 'Installed Liu Yao interpreter skill shown in ChatGPT Skills list'
            : 'ChatGPT Skills 列表中显示已安装的八讲六爻解读'}
          width={1648}
          height={676}
        />
        <p className="ai-guide-note">
          {isEn
            ? 'ChatGPT Skills may require a paid plan or workspace access. If you do not see Plugins/Skills, copy the Agent install prompt above to use it in Codex, Claude Code, or OpenCode — or paste the plain-text chart directly into Claude, DeepSeek, or Gemini.'
            : 'ChatGPT 的 Skills 功能可能需要会员订阅，并且会受账号或工作区权限影响。如果暂时看不到 Plugins 或 Skills，也可以复制页面上方的安装指令，尝试在 Codex、Claude Code、OpenCode 等工具中安装和调用。'}
        </p>
      </GuideStep>

      <GuideStep
        number="02"
        title={isEn ? 'Auto-Append AI Prompt When Copying Charts' : '让复制内容自动带上 AI 指令'}
        tag={isEn ? 'Recommended' : '推荐设置'}
      >
        <p>
          {isEn ? (
            <>
              Click once below to enable "Append AI Prompt" with the recommended prompt. You can edit it anytime in{' '}
              <Link to={settingsPath}>Settings</Link>.
            </>
          ) : (
            <>
              点击一次即可开启「附加 AI 指令」，并写入本教程推荐的提示词。你也可以稍后前往
              <Link to={settingsPath}>设置</Link>修改。
            </>
          )}
        </p>
        <div className="ai-guide-quick-setup">
          <div>
            <span>AI COPY PRESET</span>
            <p>
              {isAiGuideConfigured
                ? (isEn ? 'Recommended preset active' : '推荐设置已启用')
                : (isEn ? 'Enable and save locally in this browser' : '自动开启并保存到当前浏览器')}
            </p>
          </div>
          <button
            type="button"
            className={`btn ${isAiGuideConfigured ? '' : 'btn-primary'}`}
            onClick={requestAiGuideSetup}
            disabled={isAiGuideConfigured}
          >
            {isAiGuideConfigured
              ? (isEn ? 'Configured ✓' : '已设置 ✓')
              : (isEn ? 'One-Click Setup' : '一键设置')}
          </button>
        </div>
        {confirmOverwrite && (
          <div className="ai-guide-overwrite-confirm" role="alert">
            <p>
              {isEn
                ? 'A custom AI prompt is already saved. Replace it with the recommended prompt?'
                : '检测到已有自定义提示词。是否用教程推荐内容覆盖？'}
            </p>
            <div>
              <button type="button" className="btn btn-primary" onClick={confirmAiGuideOverwrite}>
                {isEn ? 'Overwrite & Enable' : '覆盖并启用'}
              </button>
              <button type="button" className="btn" onClick={cancelAiGuideOverwrite}>
                {isEn ? 'Cancel' : '取消'}
              </button>
            </div>
          </div>
        )}
        <GuideShot
          src="/tutorial/05-configure-ai-prompt.png"
          alt={isEn
            ? 'HEX//64 Settings copy format panel with Append AI Prompt enabled'
            : 'HEX//64 设置页的复制格式区域，已开启附加 AI 指令并填入推荐提示词'}
          caption={isEn ? 'Saved locally in your browser — normally a one-time setup.' : '设置会保存在当前浏览器中，通常只需配置一次。'}
          width={1992}
          height={646}
        />
      </GuideStep>

      <GuideStep
        number="03"
        title={isEn ? 'Cast a Hexagram and Copy the Full Chart' : '起卦，然后复制完整排盘'}
        tag={isEn ? 'Every Reading' : '每次使用'}
      >
        <p>
          {isEn ? (
            <>
              Return to the <Link to={homePath}>Casting page</Link>, cast using any method, then click <b>Copy Chart</b> on the result page.
            </>
          ) : (
            <>
              回到<Link to={homePath}>起卦页</Link>，任选一种方式完成起卦。进入结果页后点击 <b>复制排盘</b>。
            </>
          )}
        </p>
        <GuideShot
          src="/tutorial/06-copy-chart.png"
          alt={isEn
            ? 'Copy Chart button highlighted on the HEX//64 result page'
            : 'HEX//64 结果页的复制排盘按钮被红色箭头标出'}
          width={1996}
          height={480}
        />
      </GuideStep>

      <GuideStep
        number="04"
        title={isEn ? 'Paste into AI and State a Concrete Question' : '粘贴到 ChatGPT，并把问题说具体'}
        tag={isEn ? 'Get Reading' : '得到解读'}
      >
        <p>
          {isEn
            ? 'Open a new AI chat and paste the copied chart. Add your concrete question after the trailing colon and send. If you already filled in the Question field and checked "Question" on the result page, it is appended automatically.'
            : '新建一个 ChatGPT 对话，粘贴刚才复制的内容。光标会停在最后一句提示词之后，在冒号后补上你的问题，再发送即可。如果已在结果页填写「所问何事」并勾选「复制时附带：所问」，问题会自动接在冒号后。'}
        </p>
        <div className="ai-guide-example">
          <span>{isEn ? 'Example Question' : '问题示例'}</span>
          <p>
            {isEn
              ? 'Asking for myself: I completed the final interview for a software role — will I receive an offer from this company before next Friday?'
              : '我本人求职，想问下周五之前能否收到这家公司的Offer？'}
          </p>
        </div>
        {isEn ? (
          <p>
            State four clear details: <b>who is asking, the concrete situation/person, the specific outcome you care about, and the timeframe</b>.
            <br />
            For relationship questions, noting the <b>genders and roles of the people involved</b> helps clarify Shi/Ying and Significator mapping.
            <br />
            Specific questions always yield clearer, more verifiable readings than "How is my luck?"
          </p>
        ) : (
          <p>
            问题最好同时写清楚：<b>谁在问、问什么人或事、最关心的结果、时间范围</b>。
            <br />
            部分问题，比如感情相关，最好写清楚<b>问题中所有涉及到的人的性别</b>。
            <br />
            比起“最近运势如何”，具体问题更容易得到可核对的分析。
          </p>
        )}
        <GuideShot
          src="/tutorial/07-paste-in-chatgpt.png"
          alt={isEn
            ? 'Full HEX//64 plain-text chart pasted into ChatGPT with AI prompt at the end'
            : 'ChatGPT 输入框中已粘贴完整六爻排盘，末尾带有调用 Skill 的提示词'}
          caption={isEn
            ? 'Verify the chart and final prompt line are intact, add your question, and send.'
            : '确认排盘文字和最后一行提示都在，再补上问题并发送。'}
          width={1000}
          height={796}
          size="medium"
        />
        <p className="ai-guide-note">
          {isEn
            ? 'If ChatGPT does not invoke the Skill automatically, type @ at the start of the message and select the skill manually.'
            : '如果 ChatGPT 没有自动调用该 Skill，可以在消息开头输入 @，手动选择「八讲六爻解读」后再发送。'}
        </p>
      </GuideStep>

      <section className="ai-guide-finish">
        <p className="ai-guide-kicker">READY</p>
        <h2>{isEn ? 'Ready to Try a Reading' : '现在可以试一卦'}</h2>
        <p>
          {isEn
            ? 'AI readings are a reflective tool for organizing your thinking — never a substitute for qualified medical, legal, financial, or safety advice.'
            : 'AI 会先给出不含术语的总结，再展开判断。六爻解读只是工具，适合用来整理思路，不应也不能替代医疗、法律、财务或人身安全等方面的专业意见。'}
        </p>
        <SupportNudge kind="ai-guide" occurrence="finish">
          {isEn
            ? 'Found this guide helpful? Consider supporting the author to keep HEX//64 free and ad-free. '
            : '教程对你有帮助的话，欢迎支持作者，让本站保持免费、无广告。'}
        </SupportNudge>
        <div className="ai-guide-actions">
          <Link className="btn btn-primary" to={homePath}>
            {isEn ? 'Back to Casting' : '返回起卦'}
          </Link>
          <Link className="btn" to={guidePath('ai-liuyao-prompt-guide', locale)}>
            {isEn ? 'AI Prompt Templates' : 'AI 提问模板与避坑'}
          </Link>
          <Link className="btn" to={guideIndexPath}>
            {isEn ? 'All Liu Yao Guides' : '更多六爻指南'}
          </Link>
        </div>
      </section>
    </article>
  )
}

function GuideStep({
  number,
  title,
  tag,
  children,
}: {
  number: string
  title: string
  tag: string
  children: React.ReactNode
}) {
  return (
    <section className="ai-guide-step">
      <header>
        <span className="ai-guide-step-number">{number}</span>
        <div>
          <p>{tag}</p>
          <h2>{title}</h2>
        </div>
      </header>
      <div className="ai-guide-step-body">{children}</div>
    </section>
  )
}

function GuideShot({
  src,
  alt,
  caption,
  width,
  height,
  size = 'full',
  eager = false,
}: GuideShotProps) {
  return (
    <figure className={`ai-guide-shot ai-guide-shot--${size}`}>
      <div>
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}
