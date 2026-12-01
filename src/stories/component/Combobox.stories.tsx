import type { Meta, StoryObj } from "@storybook/react";
import { useId, useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Combobox, type ComboboxOption } from "../../components/Combobox.js";

const locations = [
  { id: "gangnam-1", name: "중앙점", area: "강남구" },
  { id: "jung-1", name: "중앙점", area: "중구" },
  { id: "buk-1", name: "북부점", area: "북구" },
];

function SearchExample({ loading }: { loading?: boolean }) {
  const id = useId();
  const [value, setValue] = useState("");
  const [selected, setSelected] = useState<ComboboxOption["id"]>();
  const options = locations.filter(({ name }) => name.includes(value.trim()));

  return (
    <div className="grid w-full max-w-[400px] gap-2">
      <label htmlFor={id}>점포 검색</label>
      <Combobox id={id} value={value} options={options} selectedId={selected} loading={loading}
        placeholder="점포 이름 입력"
        onInputChange={(query) => {
          setValue(query);
          setSelected(undefined);
        }}
        onSelect={(option) => {
          setValue(option.name);
          setSelected(option.id);
        }}
      />
      {selected !== undefined && <p role="status" className="m-0 text-sm">선택한 점포: {locations.find(({ id }) => id === selected)?.area} {value}</p>}
    </div>
  );
}

const meta = {
  title: "Design System/Component/Combobox",
  component: Combobox,
  parameters: { layout: "padded" },
  tags: ["autodocs"],
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj;

export const StoreSearch: Story = {
  render: () => <SearchExample />,
};

export const LoadingResults: Story = {
  render: () => <SearchExample loading />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("combobox", { name: "점포 검색" }));
    await expect(canvas.getByText("검색 중", { selector: '[aria-hidden="true"]' })).toBeVisible();
  },
};
