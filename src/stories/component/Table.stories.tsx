import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Heading } from "../../atom/Text";
import { Button } from "../../components/Button";
import { Dropdown } from "../../components/Input";
import { ListToolbar } from "../../components/ListToolbar";
import Pagination from "../../components/Pagination";
import { Table, TableHeaderCell, type TableSortDirection } from "../../components/Table";
import { cn } from "../../lib/cn";

const statusOptions = [
  { id: "all", name: "전체 상태" },
  { id: "received", name: "접수" },
  { id: "in-progress", name: "처리 중" },
  { id: "resolved", name: "완료" },
  { id: "on-hold", name: "보류" },
];

const requests = [
  { id: "REQ-104", subject: "배송지 변경", customer: "새길상사", status: "received" },
  { id: "REQ-102", subject: "결제 증빙 요청", customer: "두빛물류", status: "in-progress" },
  { id: "REQ-105", subject: "교환 접수 확인", customer: "모아유통", status: "received" },
  { id: "REQ-103", subject: "정산 내역 문의", customer: "라온상회", status: "resolved" },
  { id: "REQ-101", subject: "계정 권한 변경", customer: "새길상사", status: "resolved" },
];

const pageSize = 2;

interface RequestListExampleProps {
  loading?: boolean;
  initialStatus?: string;
  narrow?: boolean;
}

function RequestListExample({ loading, initialStatus = "all", narrow }: RequestListExampleProps) {
  const [status, setStatus] = useState(initialStatus);
  const [sortDirection, setSortDirection] = useState<TableSortDirection>();
  const [page, setPage] = useState(0);
  const matchingRequests = requests.filter((request) => status === "all" || request.status === status);
  const sortedRequests = sortDirection
    ? [...matchingRequests].sort((left, right) => sortDirection === "ascending"
      ? left.id.localeCompare(right.id)
      : right.id.localeCompare(left.id))
    : matchingRequests;
  const visibleRequests = sortedRequests.slice(page * pageSize, (page + 1) * pageSize);
  const pageCount = Math.ceil(matchingRequests.length / pageSize);
  const stateMessage = loading ? "접수 목록을 불러오는 중입니다." : "조건에 맞는 접수가 없습니다.";

  return (
    <div className={cn("mx-auto grid min-w-0 max-w-4xl grid-cols-[minmax(0,1fr)] gap-4", narrow && "w-[320px] max-w-full")}>
      <ListToolbar
        title={<Heading fontStyle="Medium" className="m-0">접수 목록</Heading>}
        resultCount={<span role="status">{loading ? "조회 중" : `${matchingRequests.length}건`}</span>}
        filters={
          <div className="w-36">
            <Dropdown
              aria-label="접수 상태"
              optionList={statusOptions}
              selected={statusOptions.find((option) => option.id === status)}
              onChange={(option) => {
                setStatus(String(option.id));
                setPage(0);
              }}
              disabled={loading}
              fullWidth
            />
          </div>
        }
        actions={
          <Button
            text="필터 초기화"
            disabled={loading || status === "all"}
            onClick={() => {
              setStatus("all");
              setPage(0);
            }}
          />
        }
      />
      <Table caption="고객 지원 접수" aria-busy={loading || undefined} className="min-w-[36rem]">
        <thead>
          <tr>
            <TableHeaderCell sort={loading ? undefined : {
              direction: sortDirection,
              onSort: () => {
                setSortDirection((direction) => direction === "ascending" ? "descending" : "ascending");
                setPage(0);
              },
            }}>
              접수 번호
            </TableHeaderCell>
            <TableHeaderCell>요청 내용</TableHeaderCell>
            <TableHeaderCell>고객</TableHeaderCell>
            <TableHeaderCell>상태</TableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {loading || !visibleRequests.length ? (
            <tr><td colSpan={4}>{stateMessage}</td></tr>
          ) : visibleRequests.map((request) => (
            <tr key={request.id}>
              <td>{request.id}</td>
              <td>{request.subject}</td>
              <td>{request.customer}</td>
              <td>{statusOptions.find((option) => option.id === request.status)?.name}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      {!loading && pageCount > 1 && (
        <Pagination currentPageIndex={page} totalPageCnt={pageCount} onPageChange={setPage} />
      )}
    </div>
  );
}

export default {
  title: "Design System/Component/Table",
  render: (args) => <RequestListExample {...args} />,
} satisfies Meta<RequestListExampleProps>;

type Story = StoryObj<RequestListExampleProps>;

export const Interactive: Story = {};

export const Empty: Story = { args: { initialStatus: "on-hold" } };

export const Loading: Story = { args: { loading: true } };

export const Narrow: Story = { args: { narrow: true } };
