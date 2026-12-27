import type { PluginModule, OB11PostSendMsg, OB11EmitEventContent } from "napcat-types";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { dirname } from "path";

// ============ 配置 ============
interface WelcomeConfig {
  enabledGroupIds: string;
  welcomeMessage: string;
  welcomeImage: string;
}

const DEFAULT_CONFIG: WelcomeConfig = {
  enabledGroupIds: "",
  welcomeMessage:
    "欢迎加入！🎉\\n\\n有问题随时在群里问~",
  welcomeImage: "",
};

let config: WelcomeConfig = { ...DEFAULT_CONFIG };
let _configPath = "";

function saveConfig() {
  if (!_configPath) return;
  try {
    const dir = dirname(_configPath);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(_configPath, JSON.stringify(config, null, 2), "utf-8");
  } catch { /* ignore */ }
}

// ============ 生命周期 ============
export const plugin_init: PluginModule["plugin_init"] = async (ctx) => {
  _configPath = ctx.configPath || "";
  if (_configPath && existsSync(_configPath)) {
    try {
      const saved = JSON.parse(readFileSync(_configPath, "utf-8"));
      config = { ...DEFAULT_CONFIG, ...saved };
      ctx.logger.log(`[欢迎] 已从 ${_configPath} 恢复配置`);
    } catch { /* ignore */ }
  }
  ctx.logger.log("[欢迎] 插件已初始化");
};

export const plugin_onevent: PluginModule["plugin_onevent"] = async (
  ctx,
  event: OB11EmitEventContent
) => {
  // 只处理群成员增加通知
  const ev = event as any;
  if (ev.post_type !== "notice") return;
  if (ev.notice_type !== "group_increase") return;

  const groupId = String(ev.group_id);
  const userId = String(ev.user_id);

  const enabledGroups = config.enabledGroupIds
    .split(",")
    .map((s: string) => s.trim());
  if (!enabledGroups.includes(groupId)) return;

  ctx.logger.log(`[欢迎] 群 ${groupId} 新成员 ${userId}`);

  // @新成员 + 欢迎消息（支持 \n 换行）+ 可选图片
  const msgText = config.welcomeMessage.replace(/\\n/g, "\n");
  const msgSegments: any[] = [
    { type: "at", data: { qq: userId } },
    { type: "text", data: { text: " " + msgText } },
  ];

  // 添加欢迎图片
  if (config.welcomeImage) {
    msgSegments.push({ type: "image", data: { file: `file://${config.welcomeImage}` } });
  }

  const params: OB11PostSendMsg = {
    message: msgSegments,
    message_type: "group",
    group_id: groupId,
  };

  try {
    await ctx.actions.call(
      "send_msg",
      params,
      ctx.adapterName,
      ctx.pluginManager.config
    );
    ctx.logger.log(`[欢迎] 已发送欢迎消息给 ${userId}`);
  } catch (e: any) {
    ctx.logger.log(`[欢迎] 发送失败: ${e.message}`);
  }
};

export const plugin_cleanup: PluginModule["plugin_cleanup"] = (ctx) => {
  ctx.logger.log("[欢迎] 插件已卸载");
};

// ============ 配置面板 ============
export const plugin_config_ui = [
  {
    key: "enabledGroupIds",
    label: "启用的群号",
    type: "string",
    default: "",
    description: "多个群号用逗号分隔，如: 123456,789012",
  },
  {
    key: "welcomeMessage",
    label: "欢迎消息",
    type: "string",
    default: DEFAULT_CONFIG.welcomeMessage,
    description: "新人进群时发送的消息（会自动 @ 新成员，用 \\n 表示换行）",
  },
  {
    key: "welcomeImage",
    label: "欢迎图片路径",
    type: "string",
    default: "",
    description: "欢迎时附带的图片文件路径（如 /path/to/welcome.gif），留空则不发送图片",
  },
];

export const plugin_get_config = () => config;

export const plugin_set_config = (_ctx: any, newConfig: any) => {
  config = { ...DEFAULT_CONFIG, ...newConfig };
  saveConfig();
};

export const plugin_on_config_change = (
  _ctx: any,
  _ui: any,
  key: string,
  value: any
) => {
  if (key in config) {
    (config as any)[key] = value;
    saveConfig();
  }
};
