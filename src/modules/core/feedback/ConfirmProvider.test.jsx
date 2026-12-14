import { describe, it, expect, vi } from "vitest"
import { useState } from "react"
import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { renderWithProviders } from "@/test/render"
import Modal from "@/modules/core/components/Modal"
import { useConfirm } from "./confirm-context"

function ModalWithConfirm({ onAnswer }) {
  const [open, setOpen] = useState(true)
  const confirm = useConfirm()
  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Editar item">
      <button type="button" onClick={async () => onAnswer(await confirm({ title: "Apagar?" }))}>
        Apagar
      </button>
    </Modal>
  )
}

describe("<ConfirmProvider>", () => {
  it("resolve true ao confirmar e false ao cancelar", async () => {
    const onAnswer = vi.fn()
    const user = userEvent.setup()
    renderWithProviders(<ModalWithConfirm onAnswer={onAnswer} />)

    await user.click(screen.getByRole("button", { name: "Apagar" }))
    const dialog = await screen.findByRole("dialog", { name: "Apagar?" })
    await user.click(within(dialog).getByRole("button", { name: "Confirmar" }))
    await waitFor(() => expect(onAnswer).toHaveBeenLastCalledWith(true))

    await user.click(screen.getByRole("button", { name: "Apagar" }))
    await user.click(
      within(await screen.findByRole("dialog", { name: "Apagar?" })).getByRole("button", {
        name: "Cancelar",
      }),
    )
    await waitFor(() => expect(onAnswer).toHaveBeenLastCalledWith(false))
  })

  it("Esc com o confirm sobre um modal fecha só o confirm", async () => {
    const onAnswer = vi.fn()
    const user = userEvent.setup()
    renderWithProviders(<ModalWithConfirm onAnswer={onAnswer} />)

    await user.click(screen.getByRole("button", { name: "Apagar" }))
    const confirmDialog = await screen.findByRole("dialog", { name: "Apagar?" })
    expect(within(confirmDialog).getByRole("button", { name: "Confirmar" })).toHaveFocus()

    await user.keyboard("{Escape}")

    await waitFor(() => expect(onAnswer).toHaveBeenCalledWith(false))
    expect(screen.queryByRole("dialog", { name: "Apagar?" })).not.toBeInTheDocument()
    expect(screen.getByRole("dialog", { name: "Editar item" })).toBeInTheDocument()
  })
})
