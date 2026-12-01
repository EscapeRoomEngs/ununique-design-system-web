import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "../../components/Button.js";
import { Status } from "../../components/Status.js";

const meta: Meta<typeof Status> = {
  title: "Design System/Component/Status",
  component: Status,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "조회와 저장 결과에는 일반 상태 안내를, 즉시 확인해야 할 오류에는 오류 상태를 사용합니다. 동적으로 안내할 때는 메시지가 비어 있을 때부터 영역을 유지하세요.",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {
  args: { tone: "success", children: "변경사항을 저장했습니다." },
};

function FailedRequest() {
  const [failed, setFailed] = useState(false);

  return (
    <div className="grid gap-3">
      <div>
        <Button text="목록 조회" onClick={() => setFailed(true)} />
      </div>
      <Status tone="error" action={failed && <Button text="다시 시도" onClick={() => setFailed(false)} />}>
        {failed && "목록을 불러오지 못했습니다. 다시 시도해 주세요."}
      </Status>
      <Status tone="info" announce={false}>저장된 자료는 목록에서 확인할 수 있습니다.</Status>
    </div>
  );
}

export const ErrorWithRetry: Story = {
  render: () => <FailedRequest />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "목록 조회" }));
    await expect(canvas.getByRole("alert")).toHaveTextContent("목록을 불러오지 못했습니다.");
    await expect(canvas.getByRole("button", { name: "다시 시도" })).toBeVisible();
  },
};
