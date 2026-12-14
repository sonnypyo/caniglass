import io.github.sonnypyo.caniglass.CanIGlass

fun main() {
    check(runCatching { CanIGlass.getAnswer("invalid", "motion") }.isFailure)
    for (bad in listOf(emptyList(), listOf("input", "input"), listOf("display_pixels"))) {
        check(runCatching { CanIGlass.compareDevices(bad) }.isFailure)
    }
    val needs = CanIGlass.requirements()
    for (keys in needs.map { listOf(it) } + listOf(needs)) {
        for (row in CanIGlass.compareDevices(keys)) {
            println(listOf(row.id, row.verdict, row.blocked.joinToString(","),
                row.limited.joinToString(","), row.unclear.joinToString(",")).joinToString("|"))
        }
    }
}
