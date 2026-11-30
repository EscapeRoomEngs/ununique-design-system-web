import type { Meta, StoryObj } from "@storybook/react";
import { useEffect, useState } from "react";
import { Container } from "../../atom/Container";
import { Radio } from "../../components/Input";
import { ThemeProvider } from "../../theme/ThemeProvider";

const meta: Meta<typeof Radio> = {
  title: "Design System/Component/Radio",
  component: Radio,
  parameters: { layout: "centered" },
  argTypes: { color: { control: "text" } },
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof meta>;

export const RadioExample: Story = {
  args: { id: "radio-button-ex", value: "Option Text Lable", checked: true, disabled: false },
  render: (args) => {
    const [isChecked, setIsChecked] = useState(args.checked);
    useEffect(() => setIsChecked(args.checked), [args.checked]);
    return (
      <Radio
        {...args}
        checked={isChecked}
        onChange={() => setIsChecked(!isChecked)}
      />
    );
  },
};
export const RadioGroupExample: Story = {
  render: () => {
    const methods = [
      { value: "pickup", label: "직접 수령" },
      { value: "delivery", label: "배송 요청" },
    ];
    const [selected, setSelected] = useState("");
    return (
      <fieldset>
        <legend>수령 방법</legend>
        {methods.map(({ value, label }) => (
          <Radio
            key={value}
            id={`radio-method-${value}`}
            name="method"
            value={value}
            label={label}
            required
            checked={selected === value}
            onChange={setSelected}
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
          <Radio color="brand" id={`radio-${theme}`} value={`${theme} brand`} checked readOnly />
        </ThemeProvider>
      ))}
    </Container>
  ),
};
