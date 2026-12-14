package io.github.sonnypyo.caniglass

data class Comparison(
    val id: String,
    val verdict: String,
    val blocked: List<String>,
    val limited: List<String>,
    val unclear: List<String>
)

object CanIGlass {
    fun listDevices(): List<String> = catalog.keys.toList()
    fun requirements(): List<String> = needs.toList()

    fun getAnswer(deviceId: String, questionId: String): String =
        requireNotNull(catalog[deviceId]?.get(questionId)) { "Unknown device or question ID" }

    fun compareDevices(requirements: List<String>): List<Comparison> {
        require(requirements.isNotEmpty() && requirements.distinct().size == requirements.size &&
            needs.containsAll(requirements)) { "Expected distinct, selectable requirements" }

        return catalog.map { (id, answers) ->
            val blocked = mutableListOf<String>()
            val limited = mutableListOf<String>()
            val unclear = mutableListOf<String>()
            for (key in requirements) {
                when (answers[key]) {
                    "supported" -> Unit
                    "unsupported", "no_hardware" -> blocked.add(key)
                    "partial" -> limited.add(key)
                    else -> unclear.add(key)
                }
            }
            val verdict = when {
                blocked.isNotEmpty() -> "no"
                limited.isNotEmpty() || unclear.isNotEmpty() -> "partly"
                else -> "yes"
            }
            Comparison(id, verdict, blocked, limited, unclear)
        }
    }
}
