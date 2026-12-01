import type { Meta, StoryObj } from "@storybook/react";
import { useId, useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button, Dialog, Dropdown, Pagination, TextField } from "../../index";

const statusOptions = [
  { id: "new", name: "신규" },
  { id: "in-progress", name: "처리 중" },
  { id: "resolved", name: "처리 완료" },
];

function TicketProcessing() {
  const replyId = useId();
  const [status, setStatus] = useState(statusOptions[0]);
  const [reply, setReply] = useState("");
  const [hasError, setHasError] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div className="mx-auto grid w-full max-w-lg gap-4">
      <h2 className="m-0">티켓 처리</h2>
      <form className="grid gap-4" onSubmit={(event) => {
        event.preventDefault();
        setHasError(!reply.trim());
        if (reply.trim()) setConfirming(true);
      }}>
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend>상태</legend>
          <Dropdown aria-label="상태" fullWidth optionList={statusOptions} selected={status} onChange={(option) => {
            setStatus(statusOptions.find(({ id }) => id === option.id) ?? statusOptions[0]);
            setSaved(false);
          }} />
        </fieldset>
        <div className="grid gap-1">
          <label htmlFor={replyId}>답변</label>
          <TextField id={replyId} fullWidth aria-describedby={`${replyId}-message`} value={reply} isError={() => hasError} onChange={(value) => {
            setReply(value);
            setHasError(false);
            setSaved(false);
          }} />
          <p id={`${replyId}-message`} className="m-0 text-sm">{hasError ? "답변을 입력해 주세요." : "고객에게 전달할 답변을 입력하세요."}</p>
        </div>
        <Button type="submit" property="brand" text="변경사항 저장" fullWidth />
      </form>
      {saved && <p role="status" className="m-0">티켓이 업데이트되었습니다.</p>}
      <Dialog open={confirming} title="티켓 변경사항을 저장할까요?" onClose={() => setConfirming(false)} btns={[
        { text: "취소", onClick: () => setConfirming(false) },
        { text: "저장", property: "brand", onClick: () => { setConfirming(false); setSaved(true); } },
      ]}>
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-2">
          <dt>상태</dt><dd className="m-0">{status.name}</dd>
          <dt>답변</dt><dd className="m-0">{reply.trim()}</dd>
        </dl>
      </Dialog>
    </div>
  );
}

const tickets = [
  { id: "T-101", title: "결제 내역 문의", status: "new" },
  { id: "T-102", title: "조직 초대 확인", status: "in-progress" },
  { id: "T-103", title: "계정 정보 변경", status: "resolved" },
];
const filters = [{ id: "all", name: "전체 상태" }, ...statusOptions];
const pageSize = 2;

function TicketFiltering() {
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState(filters[0]);
  const [page, setPage] = useState(0);
  const results = tickets.filter((ticket) => (status.id === "all" || ticket.status === status.id)
    && `${ticket.id} ${ticket.title}`.toLowerCase().includes(keyword.trim().toLowerCase()));

  return (
    <div className="mx-auto grid w-full max-w-lg gap-4">
      <h2 className="m-0">티켓 검색 및 필터</h2>
      <TextField aria-label="티켓 검색" placeholder="번호 또는 제목으로 검색" fullWidth value={keyword} onChange={(value) => {
        setKeyword(value);
        setPage(0);
      }} />
      <Dropdown aria-label="상태 필터" fullWidth optionList={filters} selected={status} onChange={(option) => {
        setStatus(filters.find(({ id }) => id === option.id) ?? filters[0]);
        setPage(0);
      }} />
      {results.length ? <>
        <ul className="m-0 grid gap-2 pl-5">
          {results.slice(page * pageSize, (page + 1) * pageSize).map(({ id, title }) => <li key={id}>{id} {title}</li>)}
        </ul>
        <Pagination currentPageIndex={page} totalPageCnt={Math.ceil(results.length / pageSize)} onPageChange={setPage} />
      </> : <p role="status" className="m-0">조건에 맞는 티켓이 없습니다.</p>}
    </div>
  );
}

const meta = {
  title: "Design System/Template/Support Operations",
  parameters: {
    layout: "padded",
    chromatic: {
      modes: {
        redMobile: { brandTheme: "red", viewport: "opsMobile" },
        orangeMobile: { brandTheme: "orange", viewport: "opsMobile" },
        redDesktop: { brandTheme: "red", viewport: "opsDesktop" },
        orangeDesktop: { brandTheme: "orange", viewport: "opsDesktop" },
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const SearchAndFilter: Story = { render: () => <TicketFiltering /> };

export const SaveTicket: Story = {
  render: () => <TicketProcessing />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const reply = canvas.getByRole("textbox", { name: "답변" });
    const save = canvas.getByRole("button", { name: "변경사항 저장" });
    await userEvent.click(save);
    await expect(reply).toHaveAccessibleDescription("답변을 입력해 주세요.");
    await userEvent.type(reply, "확인 후 안내드리겠습니다.");
    await userEvent.click(save);
    const dialog = within(canvas.getByRole("dialog"));
    await userEvent.click(dialog.getByRole("button", { name: "저장" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("티켓이 업데이트되었습니다.");
    await expect(save).toHaveFocus();
  },
};

export const Confirmation: Story = {
  render: () => <TicketProcessing />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("textbox", { name: "답변" }), "요청하신 내용을 확인했습니다. 확인 결과와 다음 처리 단계를 안내드립니다.");
    await userEvent.click(canvas.getByRole("button", { name: "변경사항 저장" }));
    await expect(canvas.getByRole("dialog")).toBeInTheDocument();
  },
};
