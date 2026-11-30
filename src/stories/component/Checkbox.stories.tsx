import type { Meta, StoryObj } from "@storybook/react";
import { useEffect, useState } from "react";
import { Container } from "../../atom/Container";
import { Checkbox } from "../../components/Input";
import { ThemeProvider } from "../../theme/ThemeProvider";

const meta: Meta<typeof Checkbox> = {
  title: "Design System/Component/Checkbox",
  component: Checkbox,
  parameters: { layout: "centered" },
  argTypes: { color: { control: "text" } },
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof meta>;

export const CheckboxExample: Story = {
  args: {
    id: "checkbox-button-ex",
    value: "Option Text Lable",
    checked: true,
    disabled: false,
    isSquared: false,
  },
  render: (args) => {
    const [isChecked, setIsChecked] = useState(args.checked);
    useEffect(() => setIsChecked(args.checked), [args.checked]);
    return (
      <Checkbox
        {...args}
        checked={isChecked}
        onChange={() => setIsChecked(!isChecked)}
      />
    );
  },
};
export const CheckboxGroupExample: Story = {
  render: () => {
    const channels = [
      { value: "email", label: "이메일" },
      { value: "sms", label: "문자 메시지" },
    ];
    const [selected, setSelected] = useState(["email"]);
    function toggle(value: string) {
      setSelected((values) => values.includes(value) ? values.filter((item) => item !== value) : [...values, value]);
    }

    return (
      <fieldset>
        <legend>알림 수신 방법</legend>
        {channels.map(({ value, label }) => (
          <Checkbox
            key={value}
            id={`checkbox-channel-${value}`}
            name="channel"
            value={value}
            label={label}
            checked={selected.includes(value)}
            onChange={toggle}
          />
        ))}
      </fieldset>
    );
  },
};

export const BrandThemeParity: Story = {
  render: () => (
    <Container display="flex" spacing={24}>
      {(["red", "orange"] as const).map((theme) => (
        <ThemeProvider key={theme} theme={theme}>
          <Checkbox color="brand" id={`checkbox-${theme}`} value={`${theme} brand`} checked readOnly />
        </ThemeProvider>
      ))}
    </Container>
  ),
};
