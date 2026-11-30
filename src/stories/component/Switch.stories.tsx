import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Switch, type SwitchProps } from "../../components/Switch.js";

function NotificationPreference({ checked: initialChecked, ...args }: SwitchProps) {
  const [checked, setChecked] = useState(initialChecked);
  return <Switch {...args} checked={checked} onChange={setChecked} />;
}

const meta = {
  title: "Design System/Component/Switch",
  component: Switch,
  parameters: { layout: "centered" },
  tags: ["autodocs"],
  args: { label: "재고 알림", checked: false },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Notification: Story = {
  render: (args) => <NotificationPreference key={String(args.checked)} {...args} />,
};

export const DisabledNotification: Story = {
  args: { checked: true, disabled: true },
};
